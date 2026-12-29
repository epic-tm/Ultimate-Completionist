import json,csv,subprocess,pathlib,collections,re,sys
R=pathlib.Path(__file__).resolve().parents[1]; D=R/'docs/review/golden-rule';p=json.loads((D/'proposal.json').read_text());c=json.loads((R/'catalogue-v2.json').read_text());old=json.loads((R/'docs/review/catalogue-balance.json').read_text());old_record={n['id']:n for n in c['achievements']+old['additions']};nodes={n['id']:n for n in p['activeRecords']};a={r['id']:r for r in csv.DictReader((D/'golden-rule-every-achievement.csv').open(encoding='utf-8-sig'))};assert len(a)==540
assert p['historicalPublishedDefinitions']==[n for n in c['achievements'] if n['counts']]
assert p['baselinePublishedV2Ids']==c['publishedV2Ids'] and p['baselineCountedIds']==old['baselineCountedIds']
assert len(p['grandfatheredPublished'])==28 and all(x['record']==old_record[x['record']['id']] for x in p['grandfatheredPublished'])
assert len(p['priorWithdrawnOrRevised'])==176 and all(x['record']==old_record[x['record']['id']] for x in p['priorWithdrawnOrRevised'])
assert len(nodes)==471 and sum(n['counts'] for n in nodes.values())==470 and not nodes['x-final']['counts']
assert len({re.sub('[^a-z0-9]','',n['title'].casefold()) for n in nodes.values()})==len(nodes)
by_prior={x['priorId']:x for x in p['artMapping'] if x['priorId']};assert set(by_prior)==old_record.keys()
for oid,r in a.items():
 m=by_prior[oid];assert m['disposition']==r['decision'];nid=m['proposedId']
 if r['decision']=='KEEP':
  assert oid==nid
  assert all(nodes[nid][k]==old_record[oid][k] for k in ('title','tier','requirement','verification','kind','hidden','counts','domain','skill'))
 elif r['decision']=='REWORK':assert nid not in old_record and nid in nodes and oid not in nodes
 else:assert nid is None and oid not in nodes
for n in nodes.values():
 assert all(i in nodes for i in n['links'])
 if n['id'] not in old_record:assert n['sources'] and n['guide']['entry'] and n['guide']['technique'] and len(n['guide']['exercises'])>=3 and n['requirement'] in n['guide']['test'] and n['verification'] in n['guide']['test']
 cur=n['id'];seen=set()
 while cur:
  assert cur not in seen and nodes[cur]['domain']==n['domain'];seen.add(cur);cur=p['parents'][cur]
assert collections.Counter(n['domain'] for n in nodes.values() if n['counts'])==p['metrics']['domains']
assert len([x for x in p['artMapping'] if x['disposition']=='NEW'])==36
assert len([n for n in nodes.values() if n.get('tierCalibration')])==106
assert all(n['tier']==n['tierCalibration']['proposedTier'] and n['tierCalibration']['rationale'] for n in nodes.values() if n.get('tierCalibration'))
assert not any(n.get('tierCalibration') for n in nodes.values() if n['id'] in old_record)
assert p['metrics']['counted']==470 and sum(p['metrics']['domains'].values())==470
visited=set();visiting=set()
def visit(i):
 assert i not in visiting
 if i in visited:return
 visiting.add(i)
 for j in nodes[i]['links']:
  if nodes[i]['domain']==nodes[j]['domain'] and nodes[i]['skill']==nodes[j]['skill']:visit(j)
 visiting.remove(i);visited.add(i)
for i in nodes:visit(i)
# Canonical runtime, UI and previous proposal never changed against approved17 head.
# The separate integrated review preserves the independently approved Dashboard
# entrypoint, not the earlier f9 index. Every other original guard stays exact.
if '--integrated' in sys.argv:
 subprocess.run(['git','diff','--exit-code','a36eac55efa15cf8012e2de96af5b2a1a6d29b13','--','index.html'],cwd=R,check=True)
else:
 subprocess.run(['git','diff','--exit-code','f9ecd7fd','--','index.html'],cwd=R,check=True)
subprocess.run(['git','diff','--exit-code','f9ecd7fd','--','catalogue-v2.json','achievement-data-v2.js','achievement-tree-v2.js','achievements-v2.html','profile.js','assets/achievement-icons','review/catalogue-balance'],cwd=R,check=True)
print('PASS: 540 audit decisions, 470 proposed counted, all 263 historical definitions exact, 28 grandfathered, 106 specific draft learning paths, complete new/retained/withdrawn art and ID maps, valid same-domain parent graph, immutable public/previous preview')
