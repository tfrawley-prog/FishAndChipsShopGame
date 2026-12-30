"""Exercise all 42 test scenarios and verify an older V0.9.9 snapshot migrates."""
import os
from playwright.sync_api import sync_playwright
base=os.getenv('SALTWATER_URL','http://127.0.0.1:8399')
bin=os.getenv('CHROMIUM_PATH','/tmp/chromium')
# Reuse deterministic driver without running the script's test suite.
from pathlib import Path
src=(Path(__file__).parent/'browser_smoke.py').read_text()
exec(src[src.index('INIT='):src.index('with sync_playwright() as pw:')].replace("BASE+path","base+path"))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=bin,args=['--no-sandbox','--disable-dev-shm-usage','--single-process'])
 ctx,p,errors,requests=setup(b,'/')
 p.on('dialog',lambda d:d.accept())
 p.locator('#startGame').click()
 assert p.evaluate('TEST_STORE && typeof simulatePurchase==="function"')
 p.evaluate("simulatePurchase('cash_10000');simulatePurchase('kitchen_max');simulatePurchase('building_max')")
 assert p.evaluate("money===10000 && buildingTier===3 && Object.values(cfg).every(x=>x.level===6)")
 count=0
 for path,levels in [('starter',range(6)),('original',range(6,18)),('cafe',range(6,18)),('premium',range(6,18))]:
  for i in levels:
   p.evaluate("([path,level])=>testJump(path,level)",[path,i])
   r=run_shift(p);count+=1
   assert r['served']==r['total'] and r['missed']==r['burns']==0,r
   assert p.evaluate('saveSnapshot()'),r
  print(path,'passed',flush=True)
 snapshot=p.evaluate('JSON.parse(localStorage.getItem(SAVE))')
 # V0.9.9 used version 2 without a build marker, while keeping the same schema.
 del snapshot['build']
 p.add_init_script("localStorage.setItem('saltwater-v09-campaign',"+__import__('json').dumps(__import__('json').dumps(snapshot))+")")
 p.reload();p.locator('#continueGame').click();p.locator('#shiftReport').wait_for(state='visible')
 assert p.evaluate('money')==snapshot['money']
 assert p.evaluate('saveSnapshot()')
 assert not errors,errors
 print('All',count,'tester shifts and old-format save migration passed',flush=True)
 b.close()
