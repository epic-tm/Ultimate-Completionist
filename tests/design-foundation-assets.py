from pathlib import Path
import json, hashlib, subprocess
from PIL import Image
root=Path(__file__).resolve().parents[1]
b=root/'review/design-foundation/assets/java-1.20.4'
m=json.loads((b/'manifest.json').read_text())
assert m['edition']=='Java 1.20.4'
for p,meta in m['assets'].items():
 f=b/p;assert f.is_file(),p
 assert hashlib.sha256(f.read_bytes()).hexdigest()==meta['sha256'],p
 if 'dimensions' in meta:assert list(Image.open(f).size)==meta['dimensions'],p
assert [p for p in m['assets'] if p.endswith(('.ogg','.wav','.mp3'))]==['sounds/ui-click.ogg']
assert m['assets']['sounds/ui-click.ogg']['kind']=='single non-musical UI effect'
assert hashlib.sha256((root/'review/design-foundation/project-assets/epic-stone.jpg').read_bytes()).hexdigest()=='66ba9284384aaa0a88b761443d01fcc40a2c72374ca47d4cce20b6d4888251d9'
for f in (root/'review/design-foundation/project-assets/frames').glob('*.png'):
 assert Image.open(f).size==(52,52)
for f in (root/'review/design-foundation/project-assets/sprites').glob('*.png'):
 assert Image.open(f).size==(16,16)
project=root/'review/design-foundation/project-assets'
pm=json.loads((project/'manifest.json').read_text())
for k,v in pm.items():assert hashlib.sha256((project/k).read_bytes()).hexdigest()==v['sha256'],k
print('Verified',len(m['assets']),'exact Java asset hashes and',len(pm),'project assets; single non-musical UI click, exact stone and native project artwork.')
