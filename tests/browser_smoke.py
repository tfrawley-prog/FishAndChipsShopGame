"""Run against a local HTTP server with Playwright + Chromium.
SALTWATER_URL and CHROMIUM_PATH can override defaults.
Exercises actual gameplay entry point, deterministic animation clock and storage recovery.
"""
import os, json, copy
from playwright.sync_api import sync_playwright
BASE=os.getenv('SALTWATER_URL','http://127.0.0.1:8099')
BIN=os.getenv('CHROMIUM_PATH','/tmp/chromium')
INIT="""window.requestAnimationFrame=cb=>{window.nextFrame=cb;return 1};
window.pump=(steps=1)=>{for(let i=0;i<steps;i++){const f=window.nextFrame;window.nextFrame=null;if(f)f(lastFrame+100)}}"""
DRIVER="""()=>{window.drive=(steps=20)=>{for(let i=0;i<steps;i++){
 if(phase!=='shift')break;
 const c=customers.find(c=>c.stage==='counter');if(c) c.el.click();
 for(const s of Object.values(stations)){
  if(s.state==='ready'||s.state==='burn')collect(s);
  if(s.state==='fire')stationTap(s);
  if(s.state==='idle'){
   const n=Math.min(cfg[s.kind].cap,pending(s.kind));
   for(let j=s.qty;j<n;j++)stationTap(s);
   if(s.qty)startStation(s);
  }
 }
 if(pending('drink')>drinkQueue)pourDrink();
 pump(1);
 const g=navigation.geometry(),vis=customers.filter(c=>!c.offstage);
 for(let a=0;a<vis.length;a++){
  const c=vis[a];if(!navigation.staticFree(c.x,c.y))throw new Error('Inside furniture');
  for(let b=a+1;b<vis.length;b++)if(navigation.intersects(navigation.rect(c,c.x,c.y,g),navigation.rect(vis[b],vis[b].x,vis[b].y,g)))throw new Error('Overlap')
 }
 if(i%25===0&&!saveSnapshot())throw new Error('Failed periodic save at '+level+' '+elapsed);
 }
 return {phase,level,elapsed,served:stats.served,missed:stats.missed,spawned,total:shiftOrders.length,burns:stats.burns,customers:customers.length};
}}"""
def setup(browser,path='/release/',size=(390,844),init=None):
    ctx=browser.new_context(viewport={'width':size[0],'height':size[1]},is_mobile=True,has_touch=True)
    ctx.add_init_script(INIT)
    if init:ctx.add_init_script(init)
    page=ctx.new_page();errors=[];requests=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
    page.on('request',lambda req:requests.append(req.url))
    page.goto(BASE+path)
    page.wait_for_selector('#startGame')
    page.evaluate(DRIVER)
    return ctx,page,errors,requests
def run_shift(page):
    for _ in range(500):
        r=page.evaluate('drive(20)')
        if r['phase']=='report':
            assert page.evaluate('saveSnapshot()'),r
            return r
    raise AssertionError(f'Shift stalled: {r}')
def verify_no_errors(errors,requests):
    assert not errors,errors
    assert all(url.startswith(BASE+'/') for url in requests),requests
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=BIN,args=['--no-sandbox','--disable-dev-shm-usage','--single-process'])
    ctx,p,errors,requests=setup(browser)
    assert p.evaluate("typeof simulatePurchase==='undefined' && typeof testJump==='undefined' && !document.querySelector('#testStoreTab')")
    p.locator('#startGame').click()
    assert p.evaluate("saveSnapshot() && SaveGuard.parse(localStorage.getItem(SAVE),true)!=null")
    p.evaluate('pump(100)')
    p.locator('.customer.counter').click()
    p.evaluate("pump(30)")
    # Real keyboard input for load, down and up (same handlers as touch).
    p.locator('.station.chips').press('Enter')
    p.locator('.station.chips').press('ArrowDown')
    p.evaluate('pump(80)')
    p.locator('.station.chips').press('ArrowUp')
    assert p.evaluate('stats.served===1 && !tutorialActive')
    results=[]
    for i in range(18):
        r=run_shift(p);results.append(r)
        print('Release shift',i+1,r,flush=True)
        assert r['served']+r['missed']==r['total'] and r['burns']==0
        if i==0:
            p.locator('#reportManage').click()
            p.locator('[data-tab=building]').click()
            p.locator('[data-view=exterior]').first.click()
            assert p.locator('.exterior-picture img').get_attribute('src').endswith('original-stage-0.webp')
            p.locator('#closeUpgrades').click()
        if i==2 and p.locator('#nightShift').is_visible():
            p.locator('#nightShift').click()
            bonus=run_shift(p)
            print('Night bonus',bonus,flush=True)
        # Earned upgrades, no grants. Use ordinary management buy buttons when affordable.
        p.locator('#reportManage').click()
        p.locator('[data-tab=equipment]').click()
        for j in range(4):
            b=p.locator('#upgradeList .upgrade-row button').nth(j)
            if b.is_enabled():b.click()
        p.locator('#closeUpgrades').click()
        p.locator('#nextShift').click()
        if i==5:
            assert p.locator('.path-choice').count()==1
            p.locator('.path-choice').click()
    p.locator('#gameOver').wait_for(state='visible')
    assert p.evaluate('saveSnapshot()')
    fresh=p.evaluate('localStorage.getItem(SAVE)')
    # Save in report/complete states must not award bonuses again.
    p.reload();p.locator('#continueGame').click()
    p.locator('#gameOver').wait_for(state='visible')
    assert p.evaluate('money')==json.loads(fresh)['money']
    verify_no_errors(errors,requests)
    print('Release campaign complete',sum(x['served'] for x in results),'served',flush=True)
    browser.close()
    # Storage, privacy and viewport regressions. Different browser per viewport for single-process Chromium.
    for size in [(320,568),(375,667),(430,932),(480,700)]:
        browser=pw.chromium.launch(executable_path=BIN,args=['--no-sandbox','--disable-dev-shm-usage','--single-process'])
        ctx,p,errors,requests=setup(browser,size=size)
        p.locator('#startGame').click()
        p.evaluate('pump(100);saveSnapshot()')
        good=p.evaluate('localStorage.getItem(SAVE)')
        # Restore exact active state after reload.
        p.reload();p.locator('#continueGame').click()
        assert p.evaluate('saveSnapshot()')
        p.locator('#upgradeBtn').click()
        p.locator('[data-tab=building]').click()
        assert p.locator('.studio-hero').is_visible()
        p.locator('#closeUpgrades').click()
        verify_no_errors(errors,requests)
        # A corrupt primary must fall back to last known-good save without running injected strings.
        key='saltwater-release-v1'
        bad=json.loads(good);bad['customers'][0]['person'][1]='<img src=x onerror=alert(1)>'
        js=f"""if(location.pathname.endsWith('/release/')){{localStorage.setItem({json.dumps(key+'-backup')},{json.dumps(good)});localStorage.setItem({json.dumps(key)},{json.dumps(json.dumps(bad))})}}"""
        p.add_init_script(js);p.reload()
        assert 'Recovered' in p.locator('#storageNotice').inner_text()
        p.locator('#continueGame').click()
        assert p.evaluate('saveSnapshot()')
        print('Viewport/recovery passed',size,flush=True)
        verify_no_errors(errors,requests)
        browser.close()
print('ALL BROWSER TESTS PASSED',flush=True)
