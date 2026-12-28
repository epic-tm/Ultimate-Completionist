"""Generate review-only addition payload; do not mutate published catalogue."""
import json, pathlib, collections
root=pathlib.Path(__file__).resolve().parents[1]
folder=root/'docs/definitive'
base=json.loads((root/'catalogue-v2.json').read_text())
master=json.loads((folder/'master-candidate-baseline.json').read_text())
domains=[d['id'] for d in base['domains'] if d['id']!='convergence']
renames={'c-critical':'Read Between Worlds','i-ethicstradeoffs':'The Moral Compass','m-fraccalc':'Fraction Action','c-embroidery':'Thread the Needle','k-translate':'Across the Language Gap','k-minutes':'Minutes Matter','m-ruleswitch':'Rule Roulette','t-observability':'Leave a Trace','k-transcript':'Every Spoken Word','k-edit':'Clear Copy','k-demo-talk':'Watch and Learn','k-alt-text':'Picture This in Words'}
# collision against all existing and master titles is an explicit new proposal rename only.
existing=base['achievements']+master['additions']; existingids={n['id'] for n in existing}
add=[]; parents={}; sources={}; names={n['title'].casefold() for n in existing}
for domain in domains:
 f=json.loads((folder/(domain+'.json')).read_text()); new=f['additions']
 for a in new:
  a=dict(a); a['title']=renames.get(a['id'],a['title'])
  assert a['title'].casefold() not in names, (a['id'],a['title'])
  names.add(a['title'].casefold())
  assert a['id'] not in existingids and a['domain']==domain and a['counts'] and a['tier'] in base['tiers']
  existingids.add(a['id'])
  assert all(a.get(k) for k in ['title','requirement','verification','description','icon','sources','guide'])
  assert all(s.startswith('https://') for s in a['sources'])
  a.update(status='candidate',origin=['definitive-remake-2026-12-28'],position={'compact':[0,0],'expanded':[0,0]})
  if a['id'] in renames:
   a['guide']=dict(a['guide'],title=a['title']+' — '+a['discipline'])
  add.append(a)
 members=[a for a in existing+add if a['domain']==domain]
 refinement=folder/(domain+'-parent-refinement.json')
 if refinement.exists():
  revised=json.loads(refinement.read_text());assert set(revised['parents'])==set(f['parents']);f['parents']=revised['parents']
 assert len(members)>=70,(domain,len(members))
 assert set(f['parents'])=={a['id'] for a in members}
 for id,p in f['parents'].items():
  if p is not None:assert p in f['parents'] and p!=id
  seen=set(); k=id
  while k is not None:
   assert k not in seen;seen.add(k);k=f['parents'][k]
 parents.update(f['parents'])
 sources[domain]=f.get('sources',[])
for n in existing:
 if n['domain']=='convergence': parents[n['id']]=None if n['kind']=='final' else 'x-final'
# Reuse master-reviewed clarifications without modifying frozen canonical records.
for a in base['achievements']:
 patch=master['refinements'].get(a['id'])
 if patch and patch.get('verification'):
  assert patch['verification'].startswith(a['verification']),a['id']
payload={'additions':master['additions']+add,'refinements':master['refinements'],'parents':parents,'renames':renames}
(root/'achievement-definitive-data.js').write_text('/* Generated review overlay; canonical records not replaced. */\nconst ucDefinitive='+json.dumps(payload,ensure_ascii=False,separators=(',',':'))+';\n')
all=existing+add
counts=collections.Counter(a['domain'] for a in all if a['counts'])
report={'counted':sum(counts.values()),'domainTotal':sum(counts[d] for d in domains),'domainCounts':dict(counts),'newSinceMaster':len(add),'publishedRetained':sum(bool(a['counts']) for a in base['achievements']),'skills':{d:dict(collections.Counter(a['skill'] for a in all if a['counts'] and a['domain']==d)) for d in counts},'tiers':{d:dict(collections.Counter(a['tier'] for a in all if a['counts'] and a['domain']==d)) for d in counts},'newTitleCollisionResolutions':renames}
(folder/'counts.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2))
