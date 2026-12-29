import json,hashlib,pathlib,subprocess,collections
from PIL import Image
R=pathlib.Path(__file__).resolve().parents[1];D=R/'review/golden-rule-complete-art/draft-assets';M=json.loads((D/'manifest.json').read_text());L=json.loads((D/'source-all-471-ledger.json').read_text());P=json.loads((R/'docs/review/golden-rule/proposal.json').read_text());N={n['id']:n for n in P['activeRecords']};A=json.loads((R/'assets/achievement-icons/manifest.json').read_text());approved={n['id']:n for n in A['entries']};E=M['entries'];key=('requirement','verification','kind','hidden','counts');sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest();ledger={n['id']:n for n in L['entries']};assert sha(D/'source-all-471-ledger.json')==M['sourceHashes']['all471']=='25934bac5327785e6768aa63c9c994f246fcacc577474811259085fa4ef5a756';assert len(N)==471 and sum(n['counts'] for n in N.values())==470 and len(approved)==10 and len(A['roots'])==7 and len(E)==461 and set(N)==set(E)|set(approved)==set(ledger)
file_hashes=set();pixel_hashes=set();new_paths=set()
for i in N:
 n=N[i];r=approved[i] if i in approved else E[i];l=ledger[i];assert r['id']==i and r['domain']==n['domain'] and all(r['semantic'][k]==n[k] for k in key) and r['sha256']==l['sha256'];f=R/'assets/achievement-icons'/r['file'] if i in approved else R/r['src'];assert sha(f)==r['sha256'];im=Image.open(f);assert im.size==(16,16) and im.mode=='RGBA' and set(im.getchannel('A').tobytes())<={0,255};ph=hashlib.sha256(im.tobytes()).hexdigest();assert ph not in pixel_hashes and r['sha256'] not in file_hashes;pixel_hashes.add(ph);file_hashes.add(r['sha256'])
 if i not in approved:
  assert r['approval']=='not-approved' and r['status']==l['review_status'] and r['source']==l['source']
  if r['src'].startswith('review/golden-rule-complete-art/'):assert f.name==f'{i}.png';new_paths.add(f)
  else:assert r['source']=='existing-V2-private-art' and r['src']==f'review/golden-rule-art/draft-assets/items/{i}.png'
assert len(file_hashes)==len(pixel_hashes)==471 and len(new_paths)==124 and new_paths==set((D/'items').glob('*.png'))
assert collections.Counter(r['status'] for r in E.values())=={'recognized-or-acceptable-pending-owner-review':338,'recognized-object-acceptable-pending-owner-review':89,'specificity-or-material-caution':25,'identity-refinement-still-needed':7,'recognizable-tiles-material-depth-caution':1,'recognizable-garment-rank-detail-caution':1}
assert {i for i,r in E.items() if r['status']=='identity-refinement-still-needed'}=={'p-row-race','m-root-transfer','t-instrument-validation','t-open-hardware','r-bike-rebuild','r-tile-project','k-braille-literacy'}
assert all(sha(R/'assets/achievement-icons'/r['file'])==r['sha256'] for r in A['roots'])
# No modifications to any pre-existing file at exact integrated base. New review files only.
base=M['sourceIntegratedCommit'];subprocess.run(['git','diff','--exit-code','--diff-filter=MDCRTUXB',base,'--','.'],cwd=R,check=True)
assert 'sandbox="allow-scripts"' in (R/'review/golden-rule-complete-art/index.html').read_text() and "connect-src 'none'" in (R/'review/golden-rule-complete-art/index.html').read_text()
print('PASS: 471 unique native file and RGBA hashes, exact 10+7, all semantic mappings, exact 124 added PNGs, 34 flagged cautions, integrated base byte preservation')
