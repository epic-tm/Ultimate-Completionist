"""Actual local profile entrypoint, no external traffic or account writes.
All data fixtures are separately named synthetic, not Epic's achievement history."""
import argparse,copy,datetime,json,os,re,threading,math,time
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--repo',required=True);ap.add_argument('--out',required=True);ap.add_argument('--widths',default='1280,1440,1920,320,360,390');ap.add_argument('--motion-only',action='store_true');a=ap.parse_args();ROOT=Path(a.repo);OUT=Path(a.out);OUT.mkdir(parents=True,exist_ok=True)
class H(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def do_GET(self):
  if self.path.startswith('/Ultimate-Completionist/'):self.path=self.path[len('/Ultimate-Completionist'):]
  return super().do_GET()
s=ThreadingHTTPServer(('127.0.0.1',0),partial(H,directory=str(ROOT)));threading.Thread(target=s.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{s.server_port}/Ultimate-Completionist/'
face='<svg xmlns="http://www.w3.org/2000/svg" width="224" height="224"><rect width="224" height="224" fill="#a1b9c9"/><text x="112" y="151" text-anchor="middle" fill="white" font-size="110">F</text></svg>'
banner='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1360 272"><rect width="1360" height="272" fill="#526577"/><path fill="#8fa4b7" opacity=".8" d="M0 271 406 35 690 271 989 61 1360 271z"/></svg>'
today=datetime.date(2026,12,31)
fixture={'id':'fixture-completion-v5','player_id':42,'name':'Synthetic completion fixture','founder':False,'bio':'Synthetic review profile — not Epic’s achievements.\n\n**Independent biography**','status':'V5 fixture','appearance':{'region':'','avatar':'https://fixture.invalid/avatar.svg','banner':'https://fixture.invalid/banner.svg','frame':'None','profilePresentation':{'accent':'#AD97DC'}},'title':{'id':'award-a','name':'Fixture title','detail':'Example earned title','color':'#c3a778'},'posts':[],'progress':{'entries':{},'daily':{},'today':today.isoformat(),'records':{}},'verified':[]}
def route_for(c,p):
 err=[];outside=[];p.on('pageerror',lambda e:err.append(str(e)))
 def route(r):
  u=r.request.url
  if u.startswith(base) and r.request.method=='GET' and not re.search(r'\.(mp3|ogg|wav)(?:\?|$)',u):r.continue_()
  elif u.startswith('https://fixture.invalid/avatar.svg'):r.fulfill(body=face,content_type='image/svg+xml')
  elif u.startswith('https://fixture.invalid/banner.svg'):r.fulfill(body=banner,content_type='image/svg+xml')
  elif u.startswith(('data:','blob:')):r.continue_()
  elif re.search(r'\.(mp3|ogg|wav)(?:\?|$)',u):r.abort()
  else:outside.append(u);r.abort()
 c.route('**/*',route);p.add_init_script("localStorage.setItem('uc-audio','off')")
 p.goto(base,wait_until='domcontentloaded');p.wait_for_function("!!(window.UC&&window.questStore&&window.openProfile&&window.UCCompletionV5)",timeout=10000);p.evaluate("()=>{window.UC={...UC,uid:'fixture-reviewer',self:null,publishProgress:async()=>true}}")
 return err,outside
def entries(p,scenario):
 return p.evaluate("""scenario=>{const out={};let remaining=scenario==='early'?4:scenario==='five'?5:0;if(scenario==='early'||scenario==='five'){for(const n of trees.physical){if(remaining===0)break;if(n.kind==='final'||n.tracking.levels?.length>1)continue;out['physical/'+n.id]={value:n.tracking.levels?.[0]||1,date:'2026-12-31'};remaining--}}else if(scenario==='seven'||scenario==='full'){for(const [d,ns] of Object.entries(trees)){if(scenario==='seven'&&d==='convergence')continue;for(const n of ns){if(n.kind==='final')continue;out[d+'/'+n.id]={value:n.tracking.levels?.length?(n.tracking.lower?Math.min(...n.tracking.levels):Math.max(...n.tracking.levels)):1,date:'2026-12-31'}}}}return out}""",scenario)
def mkmember(p,scenario,accent='#AD97DC',new=False):
 m=copy.deepcopy(fixture);m['appearance']['profilePresentation']['accent']=accent;m['progress']['entries']=entries(p,scenario)
 if new:m['id']='fixture-completion-'+scenario
 return m
def show(p,m,scroll=True):
 p.evaluate('m=>showMemberProfile(m)',m);p.locator('.ucCompletionV5').wait_for();p.evaluate('document.fonts.ready')
 if scroll:p.locator('.ucCompletionV5').scroll_into_view_if_needed()
 p.mouse.move(1,1);p.evaluate('document.activeElement?.blur()')
def num(p):return p.locator('.ucCompletionPercent').inner_text().replace('\n','').replace(' ','').strip()
def count(p):return p.locator('.ucCompletionCountValue').inner_text()
def await_num(p,n):p.wait_for_function("(v)=>document.querySelector('.ucCompletionDigits')?.textContent===v",arg=n,timeout=3000)
G="""()=>{let h=document.querySelector('.ucCompletionV5'),q=x=>h.querySelector(x),b=e=>{let r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}},scope=b(q('.ucCompletionScope')),read=b(q('.ucCompletionReadout')),caseBox=b(h),display=b(q('.ucCompletionDisplay')),labels=[...h.querySelectorAll('.ucCompletionAxisLabel')].map(e=>({label:e.textContent,box:b(e)})),circles=[...h.querySelectorAll('.ucCompletionDot')].map(e=>[Number(e.getAttribute('cx')),Number(e.getAttribute('cy'))]),bio=b(document.querySelector('.profileCorrectionBio')),right=b(document.querySelector('.profileCorrectionRight'));return {caseBox,display,scope,read,labels,circles,bio,right,bar:b(q('.ucCompletionTrack')),fill:b(q('.ucCompletionFill')),fillStyle:q('.ucCompletionFill').style.width,barColor:getComputedStyle(q('.ucCompletionFill')).backgroundColor,numColor:getComputedStyle(q('.ucCompletionDigits')).color,number:b(q('.ucCompletionPercent')),count:b(q('.ucCompletionCount')),view:b(q('.ucCompletionView')),heading:getComputedStyle(q('.ucCompletionTitle')).fontFamily,stroke:getComputedStyle(q('.ucCompletionTitle')).webkitTextStrokeWidth,axisSelected:[...h.querySelectorAll('.ucCompletionAxis')].map(e=>e.getAttribute('aria-pressed')),accent:getComputedStyle(h).getPropertyValue('--completion-accent').trim(),grid:getComputedStyle(q('.ucCompletionGrid polygon')).stroke,overflow:h.scrollWidth>h.clientWidth+1||document.querySelector('#pScroll').scrollWidth>document.querySelector('#pScroll').clientWidth+1,fonts:[...document.fonts].filter(f=>f.family.includes('UC V12')).map(f=>[f.family,f.status])}}"""
def geometry(p,w,scenario):
 g=p.evaluate(G);assert not g['overflow'],(w,scenario,g)
 assert g['numColor']=='rgb(255, 255, 255)' and g['barColor']=='rgb(255, 255, 255)' and g['stroke']=='0px' and 'Barlow' in g['heading'],g
 for l in g['labels']:
  x=l['box'];q=g['scope'];assert x['x']>=q['x']-.5 and x['right']<=q['right']+.5 and x['y']>=q['y']-.5 and x['bottom']<=q['bottom']+.5,(w,scenario,l,q)
 assert [x['label'] for x in g['labels']]==['PHY','MEN','INT','CRE','TEC','PRA','COM']
 for k in ['number','count','view','bar']:
  b=g[k];d=g['display'];assert b['x']>=d['x']-.5 and b['right']<=d['right']+.5 and b['y']>=d['y']-.5 and b['bottom']<=d['bottom']+.5,(w,scenario,k,b,d)
 assert g['bar']['bottom']<=g['count']['y']+1 and g['count']['bottom']<=g['view']['y']+1,(w,scenario,'readout overlap',g)
 if w>=760:assert abs(g['bio']['h']-g['right']['h'])<=1 and abs(g['right']['right']-g['caseBox']['right'])<=1,(w,scenario,g)
 vals=[4/71,0,0,0,0,0,0] if scenario=='early' else [1]*7 if scenario in ('seven','full') else [0]*7 if scenario=='zero' else None
 if vals:
  for i,(x,y) in enumerate(g['circles']):assert abs(math.hypot(x-110,y-91)-64*vals[i])<.003,(w,scenario,i,x,y)
 return g
def capture(p,w,name):
 p.locator('.ucCompletionV5').screenshot(path=str(OUT/f'{w}-{name}-card.png'));p.locator('#pScroll').evaluate('e=>e.scrollTop=0');p.screenshot(path=str(OUT/f'{w}-{name}-viewport.png'))
 # Actual complete local view at tall same-width viewport, not a mockup.
 old=p.viewport_size;frame=p.locator('.v4Chassis');height=math.ceil(max(old['height'],frame.bounding_box()['height']+100))
 p.set_viewport_size({'width':w,'height':height});p.wait_for_timeout(60);p.locator('#pScroll').evaluate('e=>e.scrollTop=0');p.screenshot(path=str(OUT/f'{w}-{name}-full.png'));p.set_viewport_size(old);p.locator('.ucCompletionV5').scroll_into_view_if_needed()
def test_motion(browser):
 results=[]
 for w,h in [(1440,900),(390,550)]:
  c=browser.new_context(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=w<500,is_mobile=w<500);p=c.new_page();err,outside=route_for(c,p)
  m=mkmember(p,'full',new=True)
  p.evaluate("""()=>{window.activationLog=[];window.numberLog=[];let last=null;const o=new MutationObserver(records=>{for(const r of records){if(r.target.classList?.contains('ucCompletionScan'))activationLog.push({at:performance.now(),hidden:r.target.hidden,old:r.oldValue})}const d=document.querySelector('.ucCompletionDigits');if(d&&d.textContent!==last){last=d.textContent;numberLog.push({at:performance.now(),value:last})}});o.observe(document.body,{subtree:true,childList:true,attributes:true,attributeOldValue:true,attributeFilter:['hidden']})}""")
  show(p,m,False)
  if w<500:assert p.locator('.ucCompletionScan').evaluate('e=>e.hidden') and num(p)=='0.00%'
  p.locator('.ucCompletionV5').evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
  p.wait_for_function("activationLog.some(x=>x.hidden===false)",timeout=3000)
  await_num(p,'100.00')
  timing=p.evaluate("""()=>{const start=activationLog.find(x=>!x.hidden),end=activationLog.find(x=>x.hidden&&x.at>=start.at),final=numberLog.find(x=>x.value==='100.00'&&x.at>=start.at);return {start,end,final,samples:numberLog.length}}""")
  assert timing['start'] and timing['end'] and timing['final'] and timing['samples']>=3,(w,timing)
  scanElapsed=timing['end']['at']-timing['start']['at'];elapsed=timing['final']['at']-timing['start']['at']
  assert 500<=scanElapsed<=900 and 750<=elapsed<=1200,(w,scanElapsed,elapsed,timing)
  p.evaluate("window.originalCompletion=document.querySelector('.ucCompletionV5')")
  show(p,m);assert p.evaluate('originalCompletion===document.querySelector(".ucCompletionV5")') and p.locator('.ucCompletionScan').evaluate('e=>e.hidden') and num(p)=='100.00%'
  # Same account genuine source update retains the connected Completion controller.
  m['progress']['entries']=entries(p,'early');show(p,m);await_num(p,'1.52')
  assert p.evaluate('originalCompletion===document.querySelector(".ucCompletionV5")') and p.locator('.ucCompletionScan').evaluate('e=>e.hidden')
  begin=p.evaluate('performance.now()');a0=p.locator('.ucCompletionAxis').nth(0).locator('.ucCompletionLabelFocus');a0.tap() if w<500 else a0.click();await_num(p,'5.63');switchElapsed=p.evaluate('performance.now()')-begin
  assert switchElapsed<600 and count(p)=='4 / 71',(w,switchElapsed,count(p))
  # Selecting again returns total; no activation replay.
  a0.tap() if w<500 else a0.click();await_num(p,'1.52');assert p.locator('.ucCompletionScan').evaluate('e=>e.hidden')
  # Different identity activates only when visible. Select immediately on
  # first scan mutation while activation is active; actual UI receives click.
  p.evaluate("""()=>{window.midScanSelected=false;const o=new MutationObserver(records=>{for(const r of records){if(r.target.classList?.contains('ucCompletionScan')&&!r.target.hidden){window.midScanSelected=true;document.querySelectorAll('.ucCompletionAxis')[1].dispatchEvent(new MouseEvent('click',{bubbles:true}));o.disconnect();break}}});o.observe(document.body,{subtree:true,attributes:true,attributeFilter:['hidden']})}""")
  other=mkmember(p,'full','#50B9EF',new=True);other['id']='fixture-other';show(p,other,False);p.locator('.ucCompletionV5').evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
  p.wait_for_function("midScanSelected&&document.querySelectorAll('.ucCompletionAxis')[1].getAttribute('aria-pressed')==='true'");await_num(p,'100.00')
  p.wait_for_function("document.querySelector('.ucCompletionCountValue').textContent==='21 / 21'");p.wait_for_timeout(350);assert p.locator('.ucCompletionScan').evaluate('e=>e.hidden') and count(p)=='21 / 21'
  assert not err and not outside,(w,err,outside);results.append({'width':w,'scanElapsedAfterObservedStart':scanElapsed,'activationElapsedAfterObservedStart':elapsed,'switchElapsed':switchElapsed,'retainedDOM':True,'newProfileActivates':True,'midScanSelection':True,'errors':err,'external':outside});print(w,'motion PASS',flush=True);c.close()
 return results
results=[]
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--mute-audio'])
 if not a.motion_only:
  for w,h in [(1280,800),(1440,900),(1920,1080),(320,640),(360,800),(390,844)]:
   if str(w) not in a.widths.split(','):continue
   c=browser.new_context(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=w<500,is_mobile=w<500,reduced_motion='reduce');p=c.new_page();err,outside=route_for(c,p);cases={}
   for sc,expect,ac,completed in [('zero','0.00','#FFFFFF','0 / 263'),('early','1.52','#AD97DC','4 / 263'),('seven','95.06','#68D4A2','250 / 263'),('full','100.00','#50B9EF','263 / 263')]:
    m=mkmember(p,sc,ac);show(p,m);await_num(p,expect);assert count(p)==completed,(w,sc,count(p));cases[sc]=geometry(p,w,sc);capture(p,w,sc)
    if sc=='early':
     a0=p.locator('.ucCompletionAxis').nth(0).locator('.ucCompletionLabelFocus')
     if w>=760:
      a0.hover();assert p.locator('.ucCompletionTooltip').is_visible() and 'Physical' in p.locator('.ucCompletionTooltip').inner_text() and num(p)=='1.52%';p.mouse.move(1,1)
     a0.tap() if w<500 else a0.click();await_num(p,'5.63');assert count(p)=='4 / 71';assert p.locator('.ucCompletionReadoutLabel').inner_text().upper()=='PHYSICAL';g=geometry(p,w,'early');assert g['axisSelected'][0]=='true';capture(p,w,'physical-selected')
     a0.tap() if w<500 else a0.click();await_num(p,'1.52');assert count(p)=='4 / 263'
     p.locator('.ucCompletionAxis').nth(6).focus();p.keyboard.press('Enter');await_num(p,'0.00');assert count(p)=='0 / 24';p.keyboard.press('Enter');await_num(p,'1.52')
   m=mkmember(p,'zero');del m['progress']['entries'];show(p,m);assert num(p)=='—' and count(p)=='—'
   # navigate actual Stats section, then return to Main; no fake routing
   show(p,mkmember(p,'early'));p.locator('.ucCompletionView').click();assert p.locator('#profile').evaluate('e=>e.classList.contains("profileCompletionist")');assert p.locator('.ucOverview').is_visible() and p.locator('.ucOverviewBig').inner_text()=='1.52%' and p.get_by_role('tab',name='Overview',exact=True).get_attribute('aria-selected')=='true';p.get_by_role('tab',name='Main',exact=True).click();assert p.locator('.ucCompletionV5').count()==1
   assert not err and not outside,(w,err,outside);results.append({'width':w,'cases':cases,'errors':err,'external':outside});(OUT/'completion-results.json').write_text(json.dumps(results,indent=2));print(w,'geometry PASS',flush=True);c.close()
 motions=test_motion(browser);(OUT/'completion-motion.json').write_text(json.dumps(motions,indent=2));browser.close()
s.shutdown()
