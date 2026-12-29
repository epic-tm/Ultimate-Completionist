"""Generate static, sandboxed review projection from canonical and proposed records.
No runtime edits, auth, progress or remote retrieval. Run from repository root.
"""
import json,html,re,pathlib
ROOT=pathlib.Path(__file__).resolve().parents[1]
OUT=ROOT/'review/catalogue-balance'
p=json.loads((ROOT/'docs/review/catalogue-balance.json').read_text())
b=json.loads((ROOT/'catalogue-v2.json').read_text())
assert len(p['baselineCountedIds'])==263 and len(p['additions'])==277
assert p['baselineCountedIds']==[n['id'] for n in b['achievements'] if n['counts']]
assert not {n['id'] for n in p['additions']} & {n['id'] for n in b['achievements']}
OUT.mkdir(parents=True,exist_ok=True)
(OUT/'catalogue-projection.js').write_text('// Generated from docs/review/catalogue-balance.json; candidate-only, no release code.\nconst ucReviewAdditions='+json.dumps(p['additions'],ensure_ascii=False,separators=(',',':'))+';\nconst ucReviewRationale='+json.dumps({n['id']:p['audit'][n['id']] for n in p['additions']},ensure_ascii=False,separators=(',',':'))+';\n')
shell=(ROOT/'achievements-v2.html').read_text()
# Reuse actual approved HTML/embedded typography, replacing only account navigation
# guard, progress adapter, archived route and the review-only script chain.
shell,n=re.subn(r'<script>\s*// All normal navigation.*?</script>', '',shell,count=1,flags=re.S);assert n==1
shell=shell.replace('<title>Epic’s Completionist • Achievements</title>','<title>Catalogue proposal • read-only review</title><base href="../../">')
shell=shell.replace('<script src="achievement-progress.js?v=guest-access1"></script>', '<script src="review/catalogue-balance/catalogue-projection.js"></script><script src="review/catalogue-balance/handbook-snapshot.js"></script><script src="review/catalogue-balance/review-adapter.js"></script>')
assert 'achievement-progress.js' not in shell
shell=shell.replace('<script src="achievement-tree-v2.js?v=java-window1"></script>','<script src="achievement-tree-v2.js?v=java-window1"></script><script src="review/catalogue-balance/review-details.js"></script>')
assert 'review-details.js' in shell
# After the separate approved native-sprite infrastructure is integrated,
# regenerate to include the static allowlist and resolver. Both or neither.
pack=ROOT/'achievement-sprite-pack.js'; resolver=ROOT/'achievement-sprites.js'
assert pack.exists()==resolver.exists(), 'Sprite pack and resolver must be integrated together'
if pack.exists():
 # Integrated released HTML already loads the versioned pair. Do not initialize twice.
 has_pack='achievement-sprite-pack.js' in shell; has_resolver='achievement-sprites.js' in shell
 assert has_pack==has_resolver, 'Versioned public sprite scripts must be paired'
 if not has_pack:
  shell=shell.replace('<script src="achievement-tree-v2.js?v=java-window1"></script>', '<script src="achievement-sprite-pack.js"></script><script src="achievement-sprites.js"></script><script src="achievement-tree-v2.js?v=java-window1"></script>')
 assert shell.count('achievement-sprite-pack.js')==1 and shell.count('achievement-sprites.js')==1
 # Exact optional stable-ID resolver seam is owned by sprite infrastructure.
 assert 'ucAchievementSprites' in (ROOT/'achievement-tree-v2.js').read_text(), 'Use approved integrated stable-ID tree resolver' 
shell=shell.replace('<script src="click.js"></script>','<link rel="stylesheet" href="review/catalogue-balance/review-atlas.css"><script src="click.js"></script>')
shell=shell.replace('<a id="legacyArchive" href="achievements.html?archive=1">Legacy archive</a>','<a id="legacyArchive" hidden>Legacy archive</a>')
shell=shell.replace('id="return" aria-label="Back to menu" title="Back to menu">Done','id="return" aria-label="Return to review overview" title="Return to review overview">Overview')
shell=shell.replace('<a id="guideBtn" target="_top">View guide</a>', '<a id="guideBtn" href="#guide">View guide and sources</a>')
# Host uses exact existing font face. The sole executable UI is isolated srcdoc;
# deliberately no direct unsandboxed atlas.html file exists.
font=re.search(r'<style>@font-face.*?</style>',shell,re.S).group(0)
policy="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src data:; media-src data:; connect-src 'none'; frame-src 'self'; base-uri 'self'; form-action 'none'; object-src 'none'"
host='''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="'''+policy+'''">
<title>Ultimate Completionist • Catalogue balance review</title>
'''+font+'''
<link rel="stylesheet" href="review-host.css"></head>
<body><header aria-label="Catalogue review status"><strong>CATALOGUE REVIEW · 540 COUNTED</strong><span>Read-only · 263 released / 277 proposed · Artwork provisional</span></header>
<iframe title="Read-only achievement catalogue proposal" sandbox="allow-scripts" referrerpolicy="no-referrer" srcdoc="'''+html.escape(shell,quote=True)+'''"></iframe>
<noscript>JavaScript is required to view the tree. No account or progress data is used.</noscript>
</body></html>
'''
if pack.exists():host=host.replace('Artwork provisional','10 approved items / 7 domain icons · others provisional')
(OUT/'index.html').write_text(host)
