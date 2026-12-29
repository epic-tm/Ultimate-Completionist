"""Review-only projection into the actual main atlas iframe; no app/runtime changes.
Never serves or mutates a real account or writes data. The parent retains its released catalogue.
"""
import argparse, collections, copy, functools, json, os, re, subprocess
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from tempfile import TemporaryDirectory
from threading import Thread
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
C=json.loads((ROOT/'catalogue-v2.json').read_text())
P=json.loads((ROOT/'docs/review/catalogue-balance.json').read_text())
base={n['id']:n for n in C['achievements']}
A=P['additions']; ids=[n['id'] for n in A]
assert len(ids)==len(set(ids)) and not base.keys() & set(ids)
assert P['baselineCountedIds']==[n['id'] for n in C['achievements'] if n['counts']]
assert len(P['baselineCountedIds'])==263 and P['baselinePublishedV2Ids']==C['publishedV2Ids']
assert base['x-final']['counts']==False
all_nodes=base|{x['id']:x for x in A}
assert len({x['title'] for x in all_nodes.values()})==len(all_nodes)
assert len({re.sub(r"[^a-z0-9]","",x["title"].casefold()) for x in all_nodes.values()})==len(all_nodes)
for n in A:
 assert n['status']=='candidate' and n['requirement'] and n['verification'] and n['sources']
 assert n.get('guide') or n.get('handbookReference'),n['id']
 assert all(x in all_nodes for x in n['links'])
 if n.get('guide'):assert all(n['guide'].get(k) for k in ('entry','technique','exercises','test','safety'))
for id,x in all_nodes.items():
 cur=id; seen=set()
 while cur:
  assert cur not in seen and all_nodes[cur]['domain']==x['domain'],(id,cur)
  seen.add(cur);cur=P['parents'][cur]
assert all(d['count']>=70 for k,d in P['metrics']['proposed'].items() if k!='convergence')
assert all(n['id'] not in ids for n in C['achievements'])
# Use exact shipped JS and JSON with only test-modal iframe candidate projection.
fixture=copy.deepcopy(C);fixture['achievements']+=copy.deepcopy(A)
for d in fixture['domains']:
 nodes=[n for n in fixture['achievements'] if n['domain']==d['id'] and n['counts']]
 counts=collections.Counter(n['skill'] for n in nodes)
 d['count']=len(nodes); d['skills']=[{'name':k,'count':v,'position':{'compact':[0,0],'expanded':[0,0]}} for k,v in counts.items()]
 if d['id']=='convergence': d['skills'].append({'name':'Ultimate Core','count':0,'position':{'compact':[0,0],'expanded':[0,0]}})
assert len(fixture['achievements'])==len(C['achievements'])+len(A)
src=(ROOT/'achievement-data-v2.js').read_text()
assert src.startswith('const ucCatalogue=')
start=src.index(';\n')
modified='const ucCatalogue='+json.dumps(fixture,separators=(',',':'),ensure_ascii=False)+src[start:]
parser=argparse.ArgumentParser();parser.add_argument('--engine',choices=['chromium','webkit'],default='chromium');parser.add_argument('--screenshots',type=Path,required=True);a=parser.parse_args()
out=a.screenshots.resolve();out.mkdir(parents=True,exist_ok=True)
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
with TemporaryDirectory() as temp:
 (Path(temp)/'Ultimate-Completionist').symlink_to(ROOT,target_is_directory=True)
 server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=temp));Thread(target=server.serve_forever,daemon=True).start()
 url=f'http://127.0.0.1:{server.server_port}/Ultimate-Completionist/'
 try:
  with sync_playwright() as pw:
   args={'args':['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']}
   if os.getenv('CHROMIUM_PATH'):args['executable_path']=os.environ['CHROMIUM_PATH']
   browser=pw.chromium.launch(**args) if a.engine=='chromium' else pw.webkit.launch()
   records=[]
   for device,w,h in [('desktop',1440,900),('mobile',390,844)]:
    c=browser.new_context(viewport={'width':w,'height':h},is_mobile=w<500,has_touch=w<500,reduced_motion='reduce')
    errors=[];external=[];bad=[];injections=[];writes=[]
    def route(r):
     req=r.request
     if not req.url.startswith((url,'data:','blob:')):external.append(req.url);r.abort();return
     if req.method!='GET':writes.append(req.url);r.abort();return
     if '/achievement-data-v2.js' in req.url and req.frame.parent_frame:
      injections.append(req.url);r.fulfill(status=200,content_type='application/javascript',body=modified);return
     r.continue_()
    c.route('**/*',route);p=c.new_page();p.on('pageerror',lambda e:errors.append(str(e)));p.on('response',lambda r:bad.append(r.url) if r.status>=400 else None)
    p.goto(url+'index.html');p.locator('a[href^="achievements-v2.html"]').click();p.locator('#chart[aria-hidden="false"]').wait_for()
    f=p.frame_locator('#chart');f.locator('#tab-physical').wait_for()
    counts={}
    for d in ['overview','physical','mental','intellectual','creative','technical','practical','communication']:
     f.locator('#tab-'+d).click();f.locator('#stage').wait_for();p.wait_for_timeout(70)
     count=len(fixture['achievements']) if d=='overview' else P['metrics']['proposed'][d]['count']
     assert f.locator('.node[data-id]').count()==count,(device,d,f.locator('.node[data-id]').count(),count)
     assert f.locator('html').evaluate('e=>e.scrollWidth<=e.clientWidth+1'),(device,d)
     assert f.locator('#stage').evaluate("e=>getComputedStyle(e).backgroundImage.includes('epic-stone.jpg')")
     p.screenshot(path=str(out/f'{device}-{d}.png'));counts[d]=count
    for target in ['p-football','m-blind-chess','i-molecules','c-stopmotion','t-version','r-def-move','k-email']:
     n=all_nodes[target];f.locator('#tab-'+n['domain']).click();f.locator('#searchToggle').click();f.locator('#findAchievement').fill(n['title'])
     f.locator('.listItem').first.click();f.locator('#milestoneTitle').wait_for()
     assert f.locator('#milestoneTitle').inner_text()==n['title'],target
     assert f.locator('#requirement').inner_text()==n['requirement'],target
     assert f.locator('#verification').inner_text()==n['verification'],target
     assert f.locator('#prerequisite').inner_text()==n['description'],target
     assert not f.locator('#action').is_visible(),target
     assert f.locator('#detail').evaluate('e=>e.scrollWidth<=e.clientWidth+1'),target
     p.screenshot(path=str(out/f'{device}-{target}.png'));f.locator('#close').click()
     if f.locator('#findAchievement').is_visible():f.locator('#searchToggle').click()
    assert p.evaluate('ucCatalogue.achievements.length')==264
    assert len(injections)==1 and not external and not bad and not errors and not writes,(injections,external,bad,errors,writes)
    assert not p.evaluate("Object.keys(localStorage).some(k=>k.startsWith('uc-core-v1:'))")
    records.append({'device':device,'counts':counts,'candidateDetails':7,'external':external,'writes':writes,'errors':errors});print(a.engine,device,'PASS',flush=True);c.close()
   browser.close();(out/'result.json').write_text(json.dumps(records,indent=2))
 finally:server.shutdown();server.server_close()
