#!/usr/bin/env python3
"""Independent on-disk native pixel audit; does not need scratch source."""
import runpy
from pathlib import Path
g=runpy.run_path(str(Path(__file__).with_name('build-full-art-review.py')))
root=g['ROOT'];out=g['OUT'];approved=g['APPROVED'];load=g['load'];sha=g['sha'];read=g['read_safe'];native=g['native'];require=g['require']
m=load(out/'draft-assets/manifest.json');a=load(approved/'manifest.json')
b=load(root/'catalogue-v2.json');p=load(root/'docs/review/catalogue-balance.json')
nodes={n['id']:n for n in b['achievements']+p['additions']};seen={};draft=m['entries']
locked=load(approved/'approved-calibration.json')['entries'];roots=load(approved/'approved-domain-calibration.json')['entries']
require(m['status']=='draft-review-only-unapproved','Draft status changed')
require(len(a['entries'])==10 and len(a['roots'])==7,'Exact approved scope changed')
require(set(draft)==set(nodes)-set(locked) and len(draft)==531,'Draft coverage changed')
require(set(f.stem for f in (out/'draft-assets/items').glob('*.png'))==set(draft),'Unexpected current draft files')
for id,r in draft.items():
 require(r['status']=='draft-unapproved' and r['src']=='review/full-sprite-remaster/draft-assets/items/'+id+'.png',id+': unsafe draft scope')
 require(r['domain']==nodes[id]['domain'] and r['semantic']=={k:nodes[id][k] for k in g['SEMANTIC']},id+': stale semantic binding')
 data=read(root/r['src']);require(sha(data)==r['sha256'],id+': draft hash mismatch');native(data,id,seen)
for r in a['entries']+a['roots']:
 id=r.get('id',r.get('spriteId'));data=read(approved/r['file']);require(sha(data)==r['sha256']==(locked|roots)[id],id+': approved hash mismatch');native(data,id,seen)
require(len(seen)==548,'Expected distinct native sprites across all 541 item records + seven approved roots')
print('PASS: independent native dimensions, binary alpha, exact hashes/semantic scope, 548 distinct visible-pixel sprites; 531 drafts remain unapproved.')
