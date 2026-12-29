"""Portable offline-source bundle: only existing review and necessary existing UI files."""
import argparse,pathlib,re,zipfile
ROOT=pathlib.Path(__file__).resolve().parents[1]
a=argparse.ArgumentParser();a.add_argument('zip',type=pathlib.Path);args=a.parse_args()
files={ROOT/f for f in ('achievement-tree.css','achievement-tree-v2.css','achievement-tree-v2.js','achievement-data.js','achievement-data-v2.js','achievement-catalog-v2.js','click.js','catalogue-v2.json','docs/review/catalogue-balance.json','docs/review/CATALOGUE-BALANCE-REPORT.md')}
files.update(f for f in (ROOT/'review/catalogue-balance').glob('*') if f.is_file())
for f in tuple(files):
 if f.suffix=='.css':
  for url in re.findall(r'url\([\'"]?([^\)\'"]+)',f.read_text()):
   if not url.startswith(('data:','https:','http:')):files.add((f.parent/url).resolve())
if (ROOT/'achievement-sprite-pack.js').exists():
 files.update(ROOT/f for f in ('achievement-sprite-pack.js','achievement-sprites.js'))
 files.update(f for f in (ROOT/'assets/achievement-icons').rglob('*') if f.is_file())
with zipfile.ZipFile(args.zip,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=9) as z:
 z.writestr('README-FIRST.txt','Ultimate Completionist catalogue balance REVIEW ONLY\n\nExtract all files. In the extracted folder run:\npython -m http.server 8000 --bind 127.0.0.1\nOpen http://127.0.0.1:8000/review/catalogue-balance/\nNo accounts, data writes or external connections. Read review/catalogue-balance/README.md.\n')
 for f in sorted(files):
  assert f.is_file() and f.is_relative_to(ROOT),(f,'missing or outside root')
  z.write(f,f.relative_to(ROOT))
with zipfile.ZipFile(args.zip) as z:assert z.testzip() is None;print(len(z.namelist()),'files; ZIP verified')
