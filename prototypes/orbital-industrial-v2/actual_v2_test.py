from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
import json,time,sys,hashlib
ROOT=Path(__file__).parent.resolve();out=ROOT/'evidence'/'actual';out.mkdir(parents=True,exist_ok=True)
class H(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=ThreadingHTTPServer(('127.0.0.1',0),partial(H,directory=str(ROOT)));Thread(target=s.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{s.server_port}/'
state=lambda p:p.evaluate('UCOrbitalReview.getState()')
wait=lambda p,expr,ms=30000:p.wait_for_function(expr,timeout=ms)
def geom(p):
 return p.evaluate("""()=>{const r=e=>{const b=e.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height,right:b.right,bottom:b.bottom}};return {w:innerWidth,h:innerHeight,doc:document.documentElement.scrollWidth,nodes:[...document.querySelectorAll('.object-hit')].map(e=>({id:e.id,...r(e),label:r(e.querySelector('.node-label'))})),title:r(document.querySelector('#title-logo')),audio:r(document.querySelector('#audio-controls')),back:r(document.querySelector('#menu-back'))}}""")
def same(p,w):
 q=state(p)['world'];assert q['instanceId']==w['instanceId'] and q['sceneId']==w['sceneId'] and q['openingCount']==1,q;return q
def distinct(g):
 assert g['doc']==g['w'],g
 for a in g['nodes']:
  assert a['w']>=44 and a['h']>=44 and a['x']>=-1 and a['right']<=g['w']+1 and a['y']>=-1 and a['bottom']<=g['h']+1,a
  L=a['label'];assert L['x']>=-1 and L['right']<=g['w']+1 and L['y']>=0,L
 for i,a in enumerate(g['nodes']):
  for b in g['nodes'][i+1:]:
   assert min(a['right'],b['right'])-max(a['x'],b['x'])<=0 or min(a['bottom'],b['bottom'])-max(a['y'],b['y'])<=0,(a,b)
ids=[('achievements','Achievements'),('library','Library'),('dashboard','Dashboard'),('minigames','Minigames'),('profile','Profile'),('settings','Settings')]
cases=[('mobile',390,844),('desktop',1440,900),('narrow',320,700),('landscape',844,390)]
if '--smoke' in sys.argv:cases=cases[:2]
if '--viewport' in sys.argv:cases=[x for x in cases if x[0]==sys.argv[sys.argv.index('--viewport')+1]]
res=[]
with sync_playwright() as pw:
 b=pw.webkit.launch()
 for name,w,h in cases:
  touch=w<500 or name=='landscape';c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=touch,is_mobile=w<500,reduced_motion='no-preference')
  p=c.new_page();outside=[];errors=[];mut=[]
  p.on('pageerror',lambda e:errors.append(str(e)));c.route('**/*',lambda r:(mut.append({'method':r.request.method,'url':r.request.url}),r.abort()) if r.request.method!='GET' else r.continue_() if r.request.url.startswith(base) or r.request.url.startswith(('data:','blob:')) else (outside.append(r.request.url),r.abort()))
  p.goto(base,wait_until='domcontentloaded');wait(p,"()=>UCOrbitalReview?.getState().phase==='title'",45000)
  title=state(p);world=title['world'];assert title['logoReady'] and world['openingCount']==1 and not world['warpActive'],title
  snap=lambda t:p.screenshot(path=str(out/f'{name}-{t}.png'),animations='allow',timeout=20000)
  snap('title')
  click=lambda l:l.tap() if touch else l.click()
  def object_click(label):
   q=p.get_by_role('button',name=label,exact=True);click(q)
  click(p.get_by_role('button',name='Enable audio'));wait(p,"()=>UCOrbitalReview.getState().audio.musicFile==='1-01. Overture.mp3'")
  click(p.get_by_role('button',name='START',exact=True));wait(p,"()=>UCOrbitalReview.getState().phase==='menu'");wait(p,"()=>UCOrbitalReview.getState().audio.musicFile==='2-01. File Select.mp3'")
  wait(p,"()=>UCOrbitalReview.getState().layout?.available===true")
  p.wait_for_timeout(800);menu=state(p);same(p,world);g=geom(p);snap('menu');distinct(g);p.wait_for_timeout(300);assert geom(p)['nodes']==g['nodes'],(g,geom(p));assert state(p)['objects']['renderCount']>menu['objects']['renderCount']
  assert 'render-fallback' not in p.locator('#menu').get_attribute('class'),menu
  assert menu['objects']['textureReady'] and menu['objects']['available'] and all(q.get('visible',True) for q in menu['layout']['items'].values()),menu
  if name=='desktop':
   p.locator('#node-achievements').focus();p.keyboard.press('ArrowRight');assert state(p)['selected']!='achievements' and state(p)['phase']=='menu'
   snap('keyboard')
  music_starts=menu['audio']['musicStarts'];routes=[]
  for id,label in ids:
   # Direct physical object click/tap; no separate confirm. 
   was=state(p)['selected'];object_click(label);
   if touch and was!=id:
    assert state(p)['phase']=='menu' and state(p)['selected']==id and p.locator('#tap-hint').is_visible();object_click(label);
   wait(p,"()=>UCOrbitalReview.getState().phase==='route'");st=state(p);assert st['activeRoute']==id,st;assert st['selected']==id;same(p,world);fg=[e for e in st['events'] if e['type']=='focus-gate'][-1];assert fg['detail']['verified'] and fg['detail']['objects']['focused']==id,fg;assert not fg['world']['cameraTransition'],fg
   if id=='achievements':
    assert p.locator('.achievement-regions button').count()==8
    click(p.get_by_role('button',name='CONVERGENCE',exact=True));assert 'The One Who Remained Human' in p.locator('.achievement-region-detail').inner_text();click(p.get_by_role('button',name='Technical',exact=True));assert p.locator('.route-list li').count()>1
    p.get_by_role('searchbox',name='Find an achievement').fill('zz_no_match_zz');assert '0 visible matching definitions' in p.locator('.route-content').inner_text();p.get_by_role('searchbox').fill('')
   elif id=='library':click(p.get_by_role('button',name='World capitals'));assert '195 countries' in p.locator('.route-detail').inner_text()
   elif id=='dashboard':p.get_by_label('Inspect day').fill('2027-01-03');click(p.get_by_role('button',name='Plan',exact=True));assert 'Plan · 2027-01-03' in p.locator('.route-empty').inner_text()
   elif id=='minigames':click(p.get_by_role('button',name='Ear Lab'));assert 'Pitch' in p.locator('.route-detail').inner_text()
   elif id=='profile':click(p.get_by_role('button',name='Activity',exact=True));assert 'Public activity' in p.locator('.route-empty').inner_text()
   else:
    p.get_by_role('checkbox',name='Mute audio').check();assert state(p)['audio']['muted'];p.get_by_role('checkbox',name='Mute audio').uncheck()
    p.get_by_role('checkbox',name='Reduce motion').check();assert state(p)['reduced'];p.get_by_role('checkbox',name='Reduce motion').uncheck();assert not state(p)['reduced']
   if name in ['desktop','mobile'] and (id=='achievements' or '--smoke' in sys.argv):snap('route-'+id)
   now=state(p);assert now['audio']['musicStarts']==music_starts,now['audio'];assert now['audio']['musicFile']=='2-01. File Select.mp3' or (now['audio']['musicFile'] is None and now['audio'].get('musicEnds',0)>0),now['audio']
   if name=='desktop' and id=='profile':p.keyboard.press('Escape')
   else:click(p.get_by_role('button',name='Return to orbital navigation'))
   wait(p,"()=>UCOrbitalReview.getState().phase==='menu'&&!document.querySelector('#menu').classList.contains('is-focusing')");now=same(p,world);assert state(p)['selected']==id;rs=[e for e in state(p)['events'] if e['type']=='return-settled'][-1];assert rs['detail']['verified'] and not rs['world']['cameraTransition'],rs
   routes.append({'id':id,'clock':now['worldClock'],'sceneId':now['sceneId'],'musicStarts':state(p)['audio']['musicStarts']})
   p.wait_for_timeout(300)
  p.locator('#volume').fill('37');assert abs(state(p)['audio']['volume']-.37)<.015
  click(p.get_by_role('button',name='Mute audio'));assert state(p)['audio']['muted'];click(p.get_by_role('button',name='Unmute audio'));assert not state(p)['audio']['muted']
  p.emulate_media(reduced_motion='reduce');wait(p,"()=>UCOrbitalReview.getState().reduced===true");same(p,world);snap('reduced')
  assert p.locator('#pointer-trail').evaluate('e=>getComputedStyle(e).display')=='none'
  click(p.get_by_role('button',name='Return to title'));wait(p,"()=>UCOrbitalReview.getState().phase==='title'");same(p,world)
  assert not outside and not errors and not mut,(outside,errors,mut)
  res.append({'viewport':name,'size':[w,h],'title':title,'menu':menu,'geometry':g,'routes':routes,'final':state(p),'outside':outside,'errors':errors,'mutations':mut});(out/('proof-'+name+'.json')).write_text(json.dumps(res[-1],indent=2));print(name,'PASS',len(routes),flush=True);c.close()
 c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,reduced_motion='reduce');p=c.new_page();p.goto(base,wait_until='domcontentloaded');wait(p,"()=>UCOrbitalReview?.getState().phase==='title'",45000);st=state(p);assert st['reduced'] and not st['world']['warpActive'] and st['world']['openingCount']==1 and not st['audio']['unlocked'];p.get_by_role('button',name='START',exact=True).tap();wait(p,"()=>UCOrbitalReview.getState().audio.musicFile==='2-01. File Select.mp3'");assert state(p)['audio']['musicStarts']==1;same(p,st['world']);(out/'initial-reduced.json').write_text(json.dumps({'title':st,'menu':state(p)},indent=2));print('initial reduced PASS',flush=True);c.close();b.close()
