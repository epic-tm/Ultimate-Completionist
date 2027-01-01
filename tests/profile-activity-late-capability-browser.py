"""Actual integrated Activity/heatmap frontend; synthetic authenticated service, no live writes."""
import argparse,json,threading,os,io
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
ROOT=Path(os.environ.get('UC_ACTIVITY_TEST_ROOT',Path(__file__).resolve().parents[1]))
ap=argparse.ArgumentParser();ap.add_argument('--screenshots',required=True);ap.add_argument('--baseline',action='store_true');a=ap.parse_args();out=Path(a.screenshots);out.mkdir(parents=True,exist_ok=True)
class H(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def do_GET(self):
  if self.path.startswith('/Ultimate-Completionist/'):self.path=self.path[len('/Ultimate-Completionist'):]
  return super().do_GET()
s=ThreadingHTTPServer(('127.0.0.1',0),partial(H,directory=str(ROOT)));threading.Thread(target=s.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{s.server_port}/Ultimate-Completionist/'
# Non-AI procedural media fixture with transparency and actual GIF animation.
png=Image.new('RGBA',(120,60),(0,0,0,0));ImageDraw.Draw(png).rectangle((20,12,100,48),fill=(83,182,214,255));pb=io.BytesIO();png.save(pb,'PNG')
frames=[]
for x in [9,56]:
 fr=Image.new('RGBA',(96,48),(0,0,0,0));ImageDraw.Draw(fr).rectangle((x,12,x+24,36),fill=(225,152,213,255));frames.append(fr)
gb=io.BytesIO();frames[0].save(gb,'GIF',save_all=True,append_images=frames[1:],duration=250,loop=0,disposal=2,transparency=0)
fixture='''async()=>{const owner={id:'fixture-owner',player_id:42,name:'Fixture player',reason:'Verified fixture',bio:'A personal page.',status:'Synthetic status',appearance:{region:'IE',frame:'None'},progress:{entries:{'physical/p-run1':{value:1,date:'2026-12-30'}},daily:{},records:{},presentation:{profilePresentation:{accent:'#B5A2F5'}}},verified:[{domain:'physical',item:'p-run1',date:'2026-12-30T12:00:00Z',by:'fixture-reviewer'}]};
 const other={id:'fixture-other',player_id:43,name:'Fixture visitor',appearance:{region:'IE'},progress:{entries:{},daily:{},records:{},presentation:{profilePresentation:{accent:'#8CD7B1'}}},verified:[]};
 const empty={id:'fixture-empty',player_id:44,name:'Empty fixture',appearance:{},progress:{entries:{},daily:{},records:{}},verified:[]};
 const person=m=>({id:m.id,name:m.name,avatar:m.appearance.avatar||'',player_id:m.player_id});
 const rows=[{id:'p1',kind:'post',body:'Legacy **bold** and __underline__',created:'2026-12-31T20:42:00Z',updated:'2026-12-31T20:42:00Z',version:1,pinned:true,author:person(owner),recipient:person(owner)},
 {id:'m1',kind:'message',body:ucBiography.encode('<span data-uc-bio-color="accent">A public message.</span>','afm',true,'post'),created:'2026-12-30T20:00:00Z',updated:'2026-12-30T20:00:00Z',version:1,pinned:false,author:person(other),recipient:person(owner)},
 {id:'p2',kind:'post',body:'A small note.',created:'2026-12-29T18:00:00Z',updated:'2026-12-29T18:00:00Z',version:1,pinned:false,author:person(other),recipient:person(other)}];
 owner.posts=rows.filter(r=>r.kind==='post'&&r.author.id===owner.id).map(r=>({...r,author:r.author.id}));
 other.posts=rows.filter(r=>r.kind==='post'&&r.author.id===other.id).map(r=>({...r,author:r.author.id}));empty.posts=[];
 window.activityFixture={owner,other,empty,rows,calls:[],headers:[],rejectNext:false,noOpNext:false,offline:false,role:'Member',sessionUid:owner.id,activityEnabled:window.ACTIVITY_FIXTURE_CAPABILITY!==false};let counter=0;
 const db={auth:{getSession:async()=>({data:{session:{user:{id:activityFixture.sessionUid},access_token:'synthetic-activity-token'}}})},rpc:(rpc,q)=>{const run=async token=>{activityFixture.calls.push({rpc,...structuredClone(q)});if(rpc==='uc_activity_api'){if(q.op==='capabilities'){const result=activityFixture.activityEnabled&&q.p.expectedActor===owner.id?{data:{version:1,activity:true}}:{error:{message:'Unavailable'}};if(window.ACTIVITY_DELAY_MS)await new Promise(r=>setTimeout(r,window.ACTIVITY_DELAY_MS));return result}if(token!=='Bearer synthetic-activity-token')throw Error('Missing bound Activity token');
 const {op,p}=q;if(activityFixture.offline)return {error:{message:'Unavailable'}};if(p.expectedActor!==owner.id)return {error:{message:'Actor mismatch'}};if(activityFixture.noOpNext&&op!=='list'){activityFixture.noOpNext=false;return {data:true}};if(activityFixture.rejectNext&&op!=='list'){activityFixture.rejectNext=false;return {error:{message:'Revision conflict'}}}
 if(op==='list'){let list=rows.filter(x=>x.recipient.id===p.profile&&(!p.day||x.created.slice(0,10)===p.day)).sort((a,b)=>b.created.localeCompare(a.created));return {data:{entries:structuredClone(list),next:null}}}
 if(op==='create'){const target=[owner,other,empty].find(m=>m.id===p.profile);const entry={id:p.requestId,kind:target.id===owner.id?'post':'message',body:p.body,created:'2026-12-31T21:59:0'+(++counter)+'Z',updated:'2026-12-31T21:59:0'+counter+'Z',version:1,pinned:false,author:person(owner),recipient:person(target)};rows.push(entry);return {data:{entry}}}
 const target=rows.find(x=>x.id===p.id&&x.kind===p.kind&&x.recipient.id===p.profile);if(!target||target.version!==p.version)return {error:{message:'Revision conflict'}};
 const authored=target.author.id===owner.id,owned=target.recipient.id===owner.id;if(op==='delete'&&(authored||owned&&target.kind==='message')){rows.splice(rows.indexOf(target),1);return {data:{deleted:true}}}
 if(op==='update'&&authored){target.body=p.body;target.version++;return {data:{entry:target}}}
 if(op==='pin'&&authored&&owned&&target.kind==='post'){target.pinned=p.pinned;target.version++;return {data:{entry:target}}}
 return {error:{message:'Denied'}}}
 if(q.op==='self'){if(!activityFixture.offline)owner.posts=rows.filter(r=>r.kind==='post'&&r.author.id===owner.id).map(r=>({...r,author:r.author.id}));return {data:{profile:structuredClone(owner),role:activityFixture.role,titles:[]}}};if(q.op==='directory')return {data:[]};if(q.op==='profile'){const member=[owner,other,empty].find(m=>m.id===q.p.id);if(member)member.posts=rows.filter(r=>r.kind==='post'&&r.author.id===member.id).map(r=>({...r,author:r.author.id}));return {data:structuredClone(member)}};if(q.op==='publishProgress')return {data:true};if(q.op==='save'){Object.assign(owner,{name:q.p.value,status:q.p.status,bio:q.p.bio,appearance:q.p.appearance});return {data:true}};if(q.op==='post'){rows.push({id:'legacy-new',kind:'post',author:person(owner),recipient:person(owner),body:q.p.value,created:'2026-12-31T22:00:00Z',updated:null,version:1,pinned:false});return {data:true}};if(q.op==='remove'){const entry=rows.find(x=>x.id===q.p.id&&x.kind==='post');if(entry&&(entry.author.id===owner.id||activityFixture.role==='Admin'))rows.splice(rows.indexOf(entry),1);return {data:true}};if(q.op==='pin'){owner.posts.find(x=>x.id===q.p.id).pinned=!owner.posts.find(x=>x.id===q.p.id).pinned;return {data:true}};throw Error(q.op)};return {then:(...args)=>run(null).then(...args),setHeader:(name,value)=>{activityFixture.headers.push({name,value});return run(value)}}},from:()=>({select:()=>({order:async()=>({data:[]})})})};activityFixture.db=db;questStore.select('uc-quests-v1:'+owner.id);questStore.setReady();await UC.session(db,{id:owner.id});openProfile()}'''
with sync_playwright() as pw:
 kw={'args':['--no-sandbox','--disable-dev-shm-usage','--mute-audio','--enable-unsafe-swiftshader']}
 if os.environ.get('CHROMIUM_PATH'):kw['executable_path']=os.environ['CHROMIUM_PATH']
 browser=pw.chromium.launch(**kw)
 for name,w,h in [('desktop',1440,900),('mobile',390,844)]:
  c=browser.new_context(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=w<500,is_mobile=w<500,reduced_motion='reduce');p=c.new_page();err=[];external=[];p.on('pageerror',lambda e:err.append(str(e)))
  def route(r):
   if r.request.url.startswith(base) and r.request.method=='GET':r.continue_()
   else:external.append(r.request.url);r.abort()
  c.route('**/*',route);p.add_init_script("localStorage.setItem('uc-audio','off');window.ACTIVITY_DELAY_MS=8500");p.goto(base,wait_until='domcontentloaded');p.wait_for_function('!!window.UC');p.evaluate(fixture);p.locator('#profile[aria-hidden=false]').wait_for()
  assert not p.evaluate('UC.activityAvailable');p.get_by_role('tab',name='Activity',exact=True).click();f=p.locator('.ucActivityFeed');f.locator('.ucActivity-post').wait_for();assert f.locator('.ucActivity-message').count()==0
  box=p.get_by_role('textbox',name='Public post');box.fill('My unsent legacy draft');assert p.evaluate('activityFixture.calls.filter(x=>x.rpc==="uc_activity_api"&&x.op==="capabilities").length')==1
  p.wait_for_function('UC.activityAvailable===true',timeout=12000);p.wait_for_timeout(100);assert box.input_value()=='My unsent legacy draft';assert f.locator('.ucActivity-message').count()==0;assert p.evaluate('activityFixture.calls.filter(x=>x.rpc==="uc_activity_api"&&x.op==="list").length')==0
  p.locator('.ucActivityRoot').screenshot(path=str(out/f'{name}-draft-preserved.png'));p.get_by_role('button',name='Publish',exact=True).click();f.get_by_text('My unsent legacy draft',exact=True).wait_for();assert p.evaluate('activityFixture.calls.filter(x=>x.rpc===\"uc_activity_api\"&&x.op===\"list\").length')==0;assert p.evaluate('activityFixture.calls.filter(x=>x.rpc===\"uc_social_api\"&&x.op===\"post\").length')==1;p.locator('.ucActivityRoot').screenshot(path=str(out/f'{name}-legacy-post-reconciled.png'));p.get_by_role('tab',name='Main',exact=True).click();p.get_by_role('tab',name='Activity',exact=True).click();f.locator('.ucActivity-message').wait_for();p.locator('.ucActivityRoot').screenshot(path=str(out/f'{name}-enabled.png'))
  # New session: denial cached briefly, explicit later Activity entry probes again.
  p.evaluate("async()=>{activityFixture.activityEnabled=false;window.ACTIVITY_DELAY_MS=0;await UC.session(null,null);await UC.session(activityFixture.db,{id:activityFixture.owner.id});openProfile()}");assert p.evaluate('UC.activityAvailable===false');p.evaluate("()=>{activityFixture.activityEnabled=true;const original=Date.now.bind(Date);Date.now=()=>original()+31000}");p.get_by_role('tab',name='Main',exact=True).click();p.get_by_role('tab',name='Activity',exact=True).click();p.wait_for_function('UC.activityAvailable===true');f.locator('.ucActivity-message').wait_for()
  # Late response after sign-out cannot enable former account or trigger a list.
  p.evaluate("async()=>{window.ACTIVITY_DELAY_MS=4500;await UC.session(null,null);await UC.session(activityFixture.db,{id:activityFixture.owner.id});openProfile();await UC.session(null,null)}");p.wait_for_timeout(2600);assert p.evaluate('UC.activityAvailable===false&&UC.uid===undefined');assert not err,err;assert not external,external;print(name,'slow discovery/draft/retry/stale actor PASS',flush=True);c.close()
 browser.close()
s.shutdown()
