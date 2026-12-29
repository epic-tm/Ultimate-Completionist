"""Package exact existing review assets and isolated proposed catalogue source. No network or account."""
import argparse,pathlib,re,zipfile
ROOT=pathlib.Path(__file__).resolve().parents[1]
a=argparse.ArgumentParser();a.add_argument('zip',type=pathlib.Path);args=a.parse_args()
files={ROOT/f for f in ('achievement-tree.css','achievement-tree-v2.css','achievement-tree-v2.js','achievement-data.js','achievement-data-v2.js','achievement-catalog-v2.js','click.js','catalogue-v2.json','achievement-sprite-pack.js','achievement-sprites.js','review/catalogue-balance/review-atlas.css','review/catalogue-balance/review-host.css','review/catalogue-balance/handbook-snapshot.js')}
files.update(f for f in (ROOT/'review/golden-rule-rework').glob('*') if f.is_file())
files.update(f for f in (ROOT/'review/golden-rule-art').rglob('*') if f.is_file())
files.update(f for f in (ROOT/'review/golden-rule-complete-art').rglob('*') if f.is_file())
files.update(f for f in (ROOT/'docs/review/golden-rule').glob('*') if f.is_file())
files.update(f for f in (ROOT/'assets/achievement-icons').rglob('*') if f.is_file())
for f in tuple(files):
 if f.suffix=='.css':
  for url in re.findall(r'url\([\'\"]?([^\)\'\"]+)',f.read_text()):
   if not url.startswith(('data:','https:','http:')):files.add((f.parent/url).resolve())
with zipfile.ZipFile(args.zip,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=9) as z:
 z.writestr('README-FIRST.txt','Ultimate Completionist GOLDEN RULE + COMPLETE NATIVE DRAFT ART REVIEW — 470 counted, review only\n\nExtract all files into one folder. Open a terminal there and run:\npython -m http.server 8000 --bind 127.0.0.1\nOpen http://127.0.0.1:8000/review/golden-rule-complete-art/\nDo not open directly as file://. No accounts, claims, data updates or external connections. Read docs/review/golden-rule/README-PROPOSAL.md for the decision ledger and release gates. This source package is intended for owner review and contains hidden criteria in its source files; the rendered guest UI conceals them. All 471 exact native item images, 10 owner-approved and 461 draft (34 cautions incl 7 identity blockers), 7 approved domains; separate derived title not counted. See review/golden-rule-complete-art/README.md. Previous retained V2 route remains included for comparison.\n')
 for f in sorted(files):
  assert f.is_file() and f.is_relative_to(ROOT),(f,'missing or outside root')
  z.write(f,f.relative_to(ROOT))
with zipfile.ZipFile(args.zip) as z:assert z.testzip() is None;print(len(z.namelist()),'files; ZIP verified')
