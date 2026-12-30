"""Generate a self-contained Xcode source package, excluding all tester code.
Run from repository: python3 tools/package_ios.py. Requires Pillow for icon.
The result needs Xcode compilation, developer signing, iPhone QA and App Review.
"""
from pathlib import Path
import shutil, json, subprocess, sys, zipfile
from PIL import Image
root=Path(__file__).resolve().parents[1]
subprocess.run([sys.executable,str(root/'tools/build_release.py')],check=True)
out=root/'ios'/'Saltwater'/'web'
if out.exists(): shutil.rmtree(out)
shutil.copytree(root/'release',out/'release')
shutil.copytree(root/'assets',out/'assets')
# The native shell does not load the hosting-provider policy or remote links.
(out/'release'/'privacy.html').write_text('''<!doctype html><html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'"><title>Saltwater privacy</title><link rel="stylesheet" href="privacy.css"></head><body><main><a href="./index.html">← Back to Saltwater</a><img src="../assets/art-v07/logo.webp" alt="Saltwater General Store"><h1>Privacy &amp; your saved store</h1><p>This offline game does not require an account or use advertising, tracking or analytics. Game progress and sound preference are stored locally on your device. There is no remote game account or cloud save. Starting a new store replaces your old store; uninstalling the app removes local game data. This first candidate contains no real purchases.</p><p><a href="./index.html">Return to your store</a></p></main></body></html>''')
catalog=root/'ios/Saltwater/Assets.xcassets';appicon=catalog/'AppIcon.appiconset';appicon.mkdir(parents=True,exist_ok=True)
(catalog/'Contents.json').write_text(json.dumps({'info':{'author':'xcode','version':1}}))
# Provisional icon uses the existing hand-illustrated exterior (not a new generated asset).
im=Image.open(root/'assets/art-v100/original-stage-3.webp').convert('RGB')
w,h=im.size;im.crop((max(0,(w-h)//2),0,max(0,(w-h)//2)+h,h)).resize((1024,1024),Image.Resampling.LANCZOS).save(appicon/'AppIcon.png')
(appicon/'Contents.json').write_text(json.dumps({'images':[{'filename':'AppIcon.png','idiom':'universal','platform':'ios','size':'1024x1024'}],'info':{'author':'xcode','version':1}},indent=2))
archive=root/'Saltwater-iOS-Release-Candidate.zip'
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED) as z:
 for p in (root/'ios').rglob('*'):
  if p.is_file():z.write(p,p.relative_to(root/'ios'))
print(archive)
