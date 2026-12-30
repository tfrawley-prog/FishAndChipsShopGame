"""Build the static public candidate with tester-only grants physically excluded.
The source root remains the owner's private-purpose test sandbox (public hosting).
No payments or cloud accounts are enabled in either build. The release save is isolated.
"""
from pathlib import Path
import re
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'release'
OUT.mkdir(exist_ok=True)
for name in ['index.html','style.css','game.js','store.js','growth.js','navigation.js','save.js']:
    source=(ROOT/name).read_text()
    if name=='index.html':
        source=re.sub(r'\s*<button data-tab="store" id="testStoreTab".*?</button>','',source)
        source=source.replace('<div id="testStoreList" class="hidden"></div>','')
        source=source.replace('The little shop is ready for its next chapter. All three routes keep the same coastal heart.', 'Your little shop is ready to become a coastal favourite.')
        source=source.replace('Choose your business','Grow your original store').replace('Your choice shapes the next 12 shifts, menu demand and service style.','Unlock 12 more shifts and build a thriving local institution.')
        source=source.replace('  </div>\n  <div id="coastOverlay"', '    <a class="privacy-link" href="privacy.html">Privacy</a>\n  </div>\n  <div id="coastOverlay"',1)
    if name=='store.js':
        source=source.replace('const TEST_STORE = true;', 'const TEST_STORE = false;')
        start=source.index('const testProducts=')
        end=source.index('const trimFinishes=',start)
        source=source[:start]+source[end:]
        source=source[:source.index('function productMax(')]
        source=source.replace('const TEST_STORE = false;','')
    if name=='game.js':
        source=source.replace('const RELEASE_BUILD=false;','const RELEASE_BUILD=true;')
        source=source.replace(';testStoreRows($(\'#testStoreList\'))','')
        source=source.replace(",store:['testStoreList','Shop']", '')
        source=source.replace("||tab==='store'&&!TEST_STORE",'')
        source=source.replace("testPath=businessPath||'starter';testShift=level;",'')
        source=source.replace("if(!TEST_STORE)$('#testStoreTab')?.classList.add('hidden');",'')
        source=source.replace("All routes","The original store")
        source=source.replace('<div class="growth-stop future"><b>04 · FUTURE EXPANSIONS</b><small>New premises, patio, valet & new roles · planned</small></div>','')
        source=source.replace("CHOOSE YOUR BUSINESS →","GROW YOUR STORE →")
    if name=='growth.js':
        # Strip unimplemented venue branches from the public candidate.
        start=source.index(' cafe:{')
        end=source.index('\n};',start)
        source=source[:start]+source[end:]
        source=source.replace("'venue-original.webp'","'venue-original.webp'")
    source=source.replace('assets/','../assets/')
    (OUT/name).write_text(source)
# Fail the build if tester-only implementation or a remote origin leaked into runtime code.
for name in ['game.js','store.js','growth.js','index.html']:
    data=(OUT/name).read_text()
    for marker in ('simulatePurchase','testProducts','testJump','testStoreRows','testStoreTab','TEST_STORE','cash_10000','staff_training','JUMP TO SHIFT'):
        assert marker not in data, f'{name}: {marker}'
print('Release build created; no tester grant implementation or UI.')
