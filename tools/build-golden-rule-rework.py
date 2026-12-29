"""Build reversible Golden Rule proposal; canonical data and prior preview untouched."""
import collections,copy,csv,json,pathlib,re
ROOT=pathlib.Path(__file__).resolve().parents[1]
D=ROOT/'docs/review/golden-rule'; OUT=ROOT/'review/golden-rule-rework'; OLD=ROOT/'review/catalogue-balance'
C=json.loads((ROOT/'catalogue-v2.json').read_text()); P=json.loads((ROOT/'docs/review/catalogue-balance.json').read_text())
old={n['id']:n for n in C['achievements']+P['additions']}; pub=set(P['baselineCountedIds']); final=old['x-final']
audit={r['id']:r for r in csv.DictReader((D/'golden-rule-every-achievement.csv').open(encoding='utf-8-sig'))}
assert len(audit)==540 and set(audit)==old.keys()-{'x-final'}
assert collections.Counter(r['decision'] for r in audit.values())=={'KEEP':364,'REWORK':70,'HANDBOOK-ONLY':68,'CONSOLIDATE':38}
revisions={}; replacements={}; new=[]
def tier_table(name):
 return {id:(tier,reason) for line in (D/name).read_text().splitlines() if line for id,tier,reason in [line.split("|")]}
rt=tier_table("tier-reassessment.tsv");nt=tier_table("new-tier-reasons.tsv")
def pathway(title,req,verify,practice,source):
 steps=[s.strip().rstrip('.') for s in practice.split(';')];assert len(steps)>=3
 return {'title':title+' — proposed learning pathway','intro':'Practice pathway for this specific proposed accomplishment; not a certification or completed full Handbook course.','entry':steps[0]+'.','technique':steps[1]+'.','exercises':[s+'.' for s in steps], 'milestones':[steps[0]+'.',steps[-1]+'.'],'test':req+' Evidence: '+verify,'safety':'Follow applicable age, equipment, privacy, supervision and legal requirements. Stop unsafe activity. Use consented, redacted or synthetic evidence when personal data is involved. Follow the specific verification boundaries above.','references':[source]}
for line in (D/'replacements.tsv').read_text().splitlines():
 if not line.strip():continue
 oid,nid,req,verify,practice,source=line.split('|');assert audit[oid]['decision']=='REWORK' and nid not in old and nid not in replacements.values()
 prev=old[oid];n=copy.deepcopy(prev);n.update(id=nid,requirement=req,verification=verify,description='Proposed revised accomplishment; historical definition is retained separately.',origin=[f'golden-rule-rework:{oid}'],status='candidate',standard='UC-proposed criterion; source informs discipline or assessment method, not UC tier endorsement.',sources=list(dict.fromkeys([source,*prev.get('sources',[])])),guide=pathway(prev['title'],req,verify,practice,source),guideStatus='specific draft pathway; independent learning-content review before release')
 tier,reason=rt[nid];n['tier']=tier;n['tierCalibration']={'previousTier':prev['tier'],'proposedTier':tier,'rationale':reason}
 n.pop('handbookReference',None); revisions[nid]=n;replacements[oid]=nid
assert set(replacements)=={i for i,r in audit.items() if r['decision']=='REWORK'} and set(rt)==set(revisions)
for line in (D/'new-achievements.tsv').read_text().splitlines():
 if not line.strip():continue
 nid,dom,skill,discipline,title,tier,req,verify,practice,source,parent,icon=line.split('|');assert nid not in old and nid not in revisions and nid not in {n['id'] for n in new}
 new.append(dict(id=nid,domain=dom,skill=skill,discipline=discipline,title=title,tier=tier,kind='skill',hidden=False,links=[parent] if parent else [],icon=icon,description='Additional distinct skill proposed after Golden Rule audit.',requirement=req,verification=verify,origin=['golden-rule-new-scope'],status='candidate',counts=True,position={'compact':[0,0],'expanded':[0,0]},sources=[source],standard='Official external standard where named; UC tier is a review estimate, not external endorsement.',guide=pathway(title,req,verify,practice,source),guideStatus='specific draft pathway; independent learning-content review before release',parent=parent or None))
assert set(nt)=={n['id'] for n in new}
for n in new:
 tier,reason=nt[n['id']];assert n['tier']==tier;n['tierCalibration']={'previousTier':None,'proposedTier':tier,'rationale':reason}
active=[];mapping=[];historical=[];prior_archive=[];rationale={}
for oid,node in old.items():
 if oid=='x-final':
  active.append(copy.deepcopy(node));mapping.append(dict(priorId=oid,proposedId=oid,disposition='derived',art='retain prior provisional final art; completion scope changes only upon approval'));continue
 r=audit[oid];decision=r['decision'];nid=oid if decision=='KEEP' else replacements.get(oid); released=oid in pub
 if nid:
  n=copy.deepcopy(node) if decision=='KEEP' else revisions[nid];active.append(n);rationale[nid]={'reason':r['rationale']+((' Difficulty: '+n['tierCalibration']['rationale']) if decision=='REWORK' else '')}
 if decision!='KEEP':
  prior_archive.append(dict(record=node,decision=decision,replacementId=nid,rationale=r['rationale'],published=released))
  if released:historical.append(dict(record=node,decision=decision,replacementId=nid,earnedTreatment='Grandfather exact earned definition and evidence; no automatic transfer or revocation; proposed active denominator changes only with approved version.'))
 mapping.append(dict(priorId=oid,proposedId=nid,disposition=decision,art='retain exact semantic ID; approved ten only; prior V2 draft subject to review' if decision=='KEEP' else 'new art required; old art archived' if nid else 'retire prior work from proposal; archived art remains available',published=released))
for n in new:active.append(n);mapping.append(dict(priorId=None,proposedId=n['id'],disposition='NEW',art='new art required'));rationale[n['id']]={'reason':'A distinct established skill or independently assessed qualification not covered adequately in the previous catalogue. Difficulty: '+n['tierCalibration']['rationale']}
ids={n['id'] for n in active};assert len(ids)==len(active)
def translate(i):return replacements.get(i,i) if i else None
def valid(i):return i if i in ids else None
by={n['id']:n for n in active};parents={}
for n in active:
 id=n['id'];oid=next((k for k,v in replacements.items() if v==id),id);parent=translate(P['parents'].get(oid,n.get('parent')));parent=valid(parent)
 # If a retired parent existed, walk its historical ancestors until a valid node remains.
 if not parent:
  p=P['parents'].get(oid)
  while p and not parent:
   p=P['parents'].get(p);parent=valid(translate(p))
 if parent==id or (parent and by[parent]['domain']!=n['domain']):parent=None
 parents[id]=parent;n['links']=list(dict.fromkeys(v for x in n.get('links',[]) if (v:=valid(translate(x))) and v!=id))
 if parent and parent not in n['links']:n['links'].insert(0,parent)
 n['parent']=parent
# The prior candidate t-etl linked back to t-data; the refined parent map makes t-etl the parent of t-data. Remove only the inverse edge in the displayed projection (the detail renderer exposes reverse links).
assert 't-data' in by['t-etl']['links'] and parents['t-data']=='t-etl'
by['t-etl']['links'].remove('t-data')
visiting=set();visited=set()
def visit_link(i):
 assert i not in visiting,('same-skill link cycle',i)
 if i in visited:return
 visiting.add(i)
 for j in by[i]['links']:
  if by[i]['domain']==by[j]['domain'] and by[i]['skill']==by[j]['skill']:visit_link(j)
 visiting.remove(i);visited.add(i)
for i in ids:visit_link(i)
for id in ids:
 seen=set();cur=id
 while cur:
  assert cur not in seen and by[cur]['domain']==by[id]['domain'],(id,cur);seen.add(cur);cur=parents[cur]
for id in {i for i,r in audit.items() if r['decision']=='KEEP'}:
 for key in ('title','tier','requirement','verification','kind','hidden','counts','domain','skill'):assert by[id][key]==old[id][key],(id,key)
counts=collections.Counter(n['domain'] for n in active if n['counts']);assert len(historical)==28 and len(prior_archive)==176 and len(active)==435+len(new)
skills={d:dict(collections.Counter(n['skill'] for n in active if n['counts'] and n['domain']==d)) for d in counts};tiers={d:dict(collections.Counter(n['tier'] for n in active if n['counts'] and n['domain']==d)) for d in counts}
proposal=dict(status='proposal only; no release or account effect',sourceCommit='f9ecd7fd',baselineCountedIds=P['baselineCountedIds'],baselinePublishedV2Ids=C['publishedV2Ids'],historicalPublishedDefinitions=[old[i] for i in P['baselineCountedIds']],grandfatheredPublished=historical,priorWithdrawnOrRevised=prior_archive,activeRecords=active,parents=parents,artMapping=mapping,metrics=dict(counted=sum(counts.values()),domains=dict(counts),skills=skills,tiers=tiers,retained=364,reworked=70,withdrawn=106,additional=len(new),grandfathered=len(historical)))
(D/'proposal.json').write_text(json.dumps(proposal,ensure_ascii=False,indent=2)+'\n')
OUT.mkdir(parents=True,exist_ok=True)
(OUT/'catalogue-projection.js').write_text('// Generated review-only projection.\nconst ucGoldenRecords='+json.dumps(active,ensure_ascii=False,separators=(',',':'))+';\nconst ucReviewRationale='+json.dumps(rationale,ensure_ascii=False,separators=(',',':'))+';\nconst ucGoldenCandidateIds='+json.dumps([n['id'] for n in active if n['id'] not in pub and n['counts']])+';\n')
adapter=(OLD/'review-adapter.js').read_text();start=adapter.index('const ucReviewCandidateIds');end=adapter.index('for(const domain',start)
adapter=adapter[:start]+'''const ucReviewCandidateIds=new Set(ucGoldenCandidateIds);
if(ucCatalogue.achievements.length!==264)throw Error('Historical catalogue mismatch');
ucCatalogue.achievements.splice(0,ucCatalogue.achievements.length,...ucGoldenRecords);
for(const key of Object.keys(ucById))delete ucById[key];
for(const n of ucGoldenRecords)ucById[n.id]=n;
'''+adapter[end:]
(OUT/'review-adapter.js').write_text(adapter)
(OUT/'review-details.js').write_text((OLD/'review-details.js').read_text().replace('540 definitions',f'{sum(counts.values())} definitions').replace("n.kind==='final'?'Derived ultimate title'",f"n.kind==='final'?'Derived title · {sum(counts.values())} counted in proposal'"))
html=(OLD/'index.html').read_text().replace('Catalogue balance review','Golden Rule proposal').replace('CATALOGUE REVIEW · 540 COUNTED',f'GOLDEN RULE REVIEW · {sum(counts.values())} COUNTED').replace('263 released / 277 proposed','263 historical records preserved').replace('review/catalogue-balance/catalogue-projection.js','review/golden-rule-rework/catalogue-projection.js').replace('review/catalogue-balance/review-adapter.js','review/golden-rule-rework/review-adapter.js').replace('review/catalogue-balance/review-details.js','review/golden-rule-rework/review-details.js').replace('href="review-host.css"','href="../catalogue-balance/review-host.css"')
(OUT/'index.html').write_text(html)
print(json.dumps(proposal['metrics'],indent=2))
