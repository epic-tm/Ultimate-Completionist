import json,hashlib,pathlib,subprocess,csv,sys
R=pathlib.Path(__file__).resolve().parents[1];D=R/'review/golden-rule-art/draft-assets';M=json.loads((D/'manifest.json').read_text());P=json.loads((R/'docs/review/golden-rule/proposal.json').read_text());N={n['id']:n for n in P['activeRecords']};K={m['proposedId'] for m in P['artMapping'] if m['disposition']=='KEEP'};A=json.loads((R/'assets/achievement-icons/manifest.json').read_text());approved={n['id'] for n in A['entries']};E=M['entries'];W=M['pending'];key=('requirement','verification','kind','hidden','counts');sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
assert M['sourceBranchCommit']=='10838d04fe63c4fc5b9bad2b3e8e444696805956' and len(N)==471 and len(K)==364 and set(E)==K-approved and len(E)==354 and len(approved)==10 and len(A['roots'])==7 and set(W)==N.keys()-K and len(W)==107
assert M['counts']=={'approved':10,'draftPendingOwner':337,'draftUnresolvedIdentity':10,'draftUnresolvedDepth':7,'pendingNewOrReworked':106,'derivedFinalPending':1}
assert {f.stem for f in (D/'items').glob('*.png')}==set(E)
for i,r in E.items():assert r['id']==i and r['domain']==N[i]['domain'] and all(r['semantic'][k]==N[i][k] for k in key) and r['src']==f'review/golden-rule-art/draft-assets/items/{i}.png' and sha(R/r['src'])==r['sha256']
for i,r in W.items():assert r['id']==i and r['domain']==N[i]['domain'] and all(r['semantic'][k]==N[i][k] for k in key) and not (D/'items'/f'{i}.png').exists()
assert sha(R/M['pendingMarker']['src'])==M['pendingMarker']['sha256']
# Integrated branch includes only the approved Dashboard index changes and
# preserves the exact independently tested frozen Golden Rule route.
if '--integrated' in sys.argv:
 subprocess.run(['git','diff','--exit-code','a36eac55efa15cf8012e2de96af5b2a1a6d29b13','--','index.html','achievement-tree-v2.js','achievement-data-v2.js','achievement-sprites.js','achievement-sprite-pack.js','assets/achievement-icons'],cwd=R,check=True)
 subprocess.run(['git','diff','--exit-code','24c66a9d0e289b9adc327e16f24fa386a91f7ccc','--','review/golden-rule-rework','docs/review/golden-rule/proposal.json'],cwd=R,check=True)
else:
 subprocess.run(['git','diff','--exit-code','a10f58f','--','index.html','achievement-tree-v2.js','achievement-data-v2.js','achievement-sprites.js','achievement-sprite-pack.js','assets/achievement-icons','review/golden-rule-rework','docs/review/golden-rule/proposal.json'],cwd=R,check=True)
assert 'sandbox="allow-scripts"' in (R/'review/golden-rule-art/index.html').read_text() and 'connect-src \'none\'' in (R/'review/golden-rule-art/index.html').read_text()
print('PASS: 364 exact semantic IDs, 354 retained V2 native file hashes, 10 owner-approved items, 7 roots, 106 pending plus derived final, no old art rebind, exact 470/production files unchanged')
