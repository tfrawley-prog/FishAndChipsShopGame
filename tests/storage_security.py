import json,os
from playwright.sync_api import sync_playwright
BASE=os.getenv('SALTWATER_URL','http://127.0.0.1:8099')
BIN=os.getenv('CHROMIUM_PATH','/tmp/chromium')
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=BIN,args=['--no-sandbox','--disable-dev-shm-usage','--single-process'])
 ctx=browser.new_context(viewport={'width':390,'height':844})
 p=ctx.new_page();p.goto(BASE+'/release/')
 p.locator('#startGame').click()
 assert p.evaluate('saveSnapshot()')
 original=p.evaluate('localStorage.getItem(SAVE)')
 # Another same-origin tab changing the primary save must stop the first tab's writes.
 q=ctx.new_page();q.goto(BASE+'/release/');q.locator('#continueGame').click()
 q.evaluate('money=123;saveSnapshot()')
 p.locator('#storageConflict').wait_for(state='visible')
 assert p.evaluate('!saveSnapshot() && paused && storageConflict')
 assert q.evaluate('JSON.parse(localStorage.getItem(SAVE)).money')==123
 # A release game cannot import a test grant even if tester state exists on the same origin.
 r=browser.new_context().new_page()
 r.add_init_script(f"localStorage.removeItem('saltwater-release-v1');localStorage.removeItem('saltwater-release-v1-backup');localStorage.setItem('saltwater-v09-campaign',{json.dumps(original)})")
 r.goto(BASE+'/release/')
 assert r.evaluate("saveData===null && document.querySelector('#continueGame').classList.contains('hidden')")
 # A browser which refuses storage must warn, not pretend a save has succeeded.
 blocked=browser.new_context().new_page()
 blocked.add_init_script("Object.defineProperty(Storage.prototype,'setItem',{value(){throw new Error('Quota');}})")
 blocked.goto(BASE+'/release/');blocked.locator('#startGame').click()
 assert blocked.evaluate('!saveSnapshot()')
 assert 'Unable to save' in blocked.locator('#storageNotice').inner_text()
 # CSP prevents dynamic inline script execution and external traffic.
 assert r.evaluate("()=>{window.injected=false;const x=document.createElement('script');x.textContent='window.injected=true';document.body.append(x);return window.injected}") is False
 print('Concurrent-tab protection, isolated saves, storage failure and CSP passed')
 browser.close()
