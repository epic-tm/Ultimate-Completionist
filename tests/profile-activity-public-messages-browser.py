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
 const db={auth:{getSession:async()=>({data:{session:{user:{id:activityFixture.sessionUid},access_token:'synthetic-activity-token'}}})},rpc:(rpc,q)=>{const run=async token=>{activityFixture.calls.push({rpc,...structuredClone(q)});if(rpc==='uc_activity_api'){if(q.op==='capabilities')return activityFixture.activityEnabled&&q.p.expectedActor===owner.id?{data:{version:1,activity:true}}:{error:{message:'Unavailable'}};if(token!=='Bearer synthetic-activity-token')throw Error('Missing bound Activity token');
 const {op,p}=q;if(activityFixture.offline)return {error:{message:'Unavailable'}};if(p.expectedActor!==owner.id)return {error:{message:'Actor mismatch'}};if(activityFixture.noOpNext&&op!=='list'){activityFixture.noOpNext=false;return {data:true}};if(activityFixture.rejectNext&&op!=='list'){activityFixture.rejectNext=false;return {error:{message:'Revision conflict'}}}
 if(op==='list'){let list=rows.filter(x=>x.recipient.id===p.profile&&(!p.day||x.created.slice(0,10)===p.day)).sort((a,b)=>b.created.localeCompare(a.created));return {data:{entries:structuredClone(list),next:null}}}
 if(op==='create'){const target=[owner,other,empty].find(m=>m.id===p.profile);const entry={id:p.requestId,kind:target.id===owner.id?'post':'message',body:p.body,created:'2026-12-31T21:59:0'+(++counter)+'Z',updated:'2026-12-31T21:59:0'+counter+'Z',version:1,pinned:false,author:person(owner),recipient:person(target)};rows.push(entry);return {data:{entry}}}
 const target=rows.find(x=>x.id===p.id&&x.kind===p.kind&&x.recipient.id===p.profile);if(!target||target.version!==p.version)return {error:{message:'Revision conflict'}};
 const authored=target.author.id===owner.id,owned=target.recipient.id===owner.id;if(op==='delete'&&(authored||owned&&target.kind==='message')){rows.splice(rows.indexOf(target),1);return {data:{deleted:true}}}
 if(op==='update'&&authored){target.body=p.body;target.version++;return {data:{entry:target}}}
 if(op==='pin'&&authored&&owned&&target.kind==='post'){target.pinned=p.pinned;target.version++;return {data:{entry:target}}}
 return {error:{message:'Denied'}}}
 if(q.op==='self'){if(!activityFixture.offline)owner.posts=rows.filter(r=>r.kind==='post'&&r.author.id===owner.id).map(r=>({...r,author:r.author.id}));return {data:{profile:structuredClone(owner),role:activityFixture.role,titles:[]}}};if(q.op==='directory')return {data:[]};if(q.op==='profile'){const member=[owner,other,empty].find(m=>m.id===q.p.id);if(member)member.posts=rows.filter(r=>r.kind==='post'&&r.author.id===member.id).map(r=>({...r,author:r.author.id}));return {data:structuredClone(member)}};if(q.op==='publishProgress')return {data:true};if(q.op==='save'){Object.assign(owner,{name:q.p.value,status:q.p.status,bio:q.p.bio,appearance:q.p.appearance});return {data:true}};if(q.op==='post'){owner.posts.push({id:'legacy-new',author:owner.id,body:q.p.value,created:'2026-12-31T22:00:00Z',pinned:false});return {data:true}};if(q.op==='remove'){const entry=rows.find(x=>x.id===q.p.id&&x.kind==='post');if(entry&&(entry.author.id===owner.id||activityFixture.role==='Admin'))rows.splice(rows.indexOf(entry),1);return {data:true}};if(q.op==='pin'){owner.posts.find(x=>x.id===q.p.id).pinned=!owner.posts.find(x=>x.id===q.p.id).pinned;return {data:true}};throw Error(q.op)};return {then:(...args)=>run(null).then(...args),setHeader:(name,value)=>{activityFixture.headers.push({name,value});return run(value)}}},from:()=>({select:()=>({order:async()=>({data:[]})})})};activityFixture.db=db;questStore.select('uc-quests-v1:'+owner.id);questStore.setReady();await UC.session(db,{id:owner.id});openProfile()}'''
results=[]
with sync_playwright() as pw:
 kw={'args':['--no-sandbox','--disable-dev-shm-usage','--mute-audio','--enable-unsafe-swiftshader']}
 if os.environ.get('CHROMIUM_PATH'):kw['executable_path']=os.environ['CHROMIUM_PATH']
 browser=pw.chromium.launch(**kw)
 for name,w,h in [('desktop',1440,900),('mobile',390,844),('narrow',320,640),('landscape',844,390)]:
  c=browser.new_context(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=w<500,is_mobile=w<500,reduced_motion='reduce');p=c.new_page();err=[];external=[];p.on('pageerror',lambda e:err.append(str(e)));p.on('dialog',lambda d:d.accept())
  def route(r):
   u=r.request.url
   if u.startswith(base) and r.request.method=='GET':r.continue_()
   elif u=='https://fixture.invalid/transparent.png':r.fulfill(body=pb.getvalue(),content_type='image/png')
   elif u=='https://fixture.invalid/animated.gif':r.fulfill(body=gb.getvalue(),content_type='image/gif')
   else:external.append(u);r.abort()
  c.route('**/*',route);p.add_init_script("localStorage.setItem('uc-audio','off');window.ACTIVITY_FIXTURE_CAPABILITY=true");p.goto(base,wait_until='domcontentloaded');p.wait_for_function('!!window.UC');p.evaluate(fixture);p.locator('#profile[aria-hidden=false]').wait_for();p.set_default_timeout(10000)
  def snap(k,loc=None):
   if name in ['desktop','mobile']:
    p.mouse.move(1,1);(loc or p).screenshot(path=str(out/f'{name}-{k}.png'))
  activity=p.locator('.ucActivityRoot');feed=p.locator('.ucActivityFeed')
  p.get_by_role('tab',name='Activity',exact=True).click();
  if a.baseline:
   p.locator('#pContent .ucRichEditor').wait_for();p.locator('#pContent').scroll_into_view_if_needed();snap('activity-before',p.locator('#pContent'));results.append({'viewport':name});c.close();continue
  feed.locator('.ucActivity-post').first.wait_for();feed.locator('.ucActivity-message').wait_for();assert p.evaluate('UC.activityAvailable===true');assert p.evaluate("activityFixture.calls.filter(x=>x.rpc==='uc_activity_api'&&x.op==='capabilities').length===1")
  assert feed.locator('.ucActivityCard').count()==3
  assert feed.locator('.ucActivityCard').first.locator('u').inner_text()=='underline'
  assert feed.locator('.ucActivity-achievement').inner_text().find('First Steps')>=0
  assert feed.locator('.ucActivity-achievement img,.ucActivity-achievement svg').count()>0
  assert feed.locator('.ucActivity-message').text_content().find('Fixture visitor → Fixture player')>=0
  assert feed.locator('.ucActivity-message .ucBioProfileAccent').evaluate('e=>getComputedStyle(e).color')=='rgb(181, 162, 245)'
  activity.scroll_into_view_if_needed();snap('activity',activity);snap('activity-overall');snap('personal-composer',activity.locator('.ucActivityComposer'))
  # Legacy raw post editing preview retains its original renderer; cancel no mutation.
  legacy=feed.locator('.ucActivity-post').first;legacy.locator('summary').click();legacy.get_by_role('button',name='Edit',exact=True).click()
  edit=legacy.locator('.ucPostEditor');assert edit.locator('textarea').input_value()=='Legacy **bold** and __underline__'
  edit.get_by_role('button',name='Preview',exact=True).click();assert edit.locator('.ucBiographyPreview u').inner_text()=='underline'
  legacy.get_by_role('button',name='Cancel',exact=True).click();assert p.evaluate('activityFixture.rows.find(x=>x.id==="p1").body')=='Legacy **bold** and __underline__'
  # Failed create leaves actual draft; successful retry uses same request ID.
  composer=activity.locator('.ucActivityComposer .ucPostEditor');area=composer.get_by_label('Public post')
  initial_height=area.bounding_box()['height'];area.fill('Accent text');area.evaluate('(e)=>{e.setSelectionRange(0,e.value.length);e.dispatchEvent(new Event("select"))}');composer.get_by_role('button',name='Profile Accent',exact=True).click()
  area.fill(area.input_value()+'\n<img src="https://fixture.invalid/transparent.png" width="160px" data-uc-bio-height="" data-uc-bio-align="center" alt="Transparent test pattern">\n<img src="https://fixture.invalid/animated.gif" width="96px" data-uc-bio-height="" data-uc-bio-align="right" alt="GIF test pattern">')
  composer.get_by_role('button',name='Preview',exact=True).click()
  assert composer.locator('.ucBioProfileAccent').inner_text()=='Accent text'
  p.wait_for_function("Array.from(document.querySelectorAll('.ucActivityComposer .ucBiographyPreview img')).every(e=>e.complete&&e.naturalWidth>0)")
  assert composer.locator('.ucBiographyPreview img').count()==2
  assert area.bounding_box()['height']>initial_height
  imgs=composer.locator('.ucBiographyPreview img')
  alignment=imgs.evaluate_all('(xs)=>xs.map(e=>{const r=e.getBoundingClientRect(),p=e.parentElement.getBoundingClientRect();return [r.left-p.left,p.right-r.right]})')
  assert abs(alignment[0][0]-alignment[0][1])<2 and abs(alignment[1][1])<2,alignment
  pngloc=composer.locator('.ucBiographyPreview img[alt="Transparent test pattern"]');pngloc.scroll_into_view_if_needed()
  rgba=Image.open(io.BytesIO(pngloc.screenshot())).convert('RGB');pw,ph=rgba.size
  assert rgba.getpixel((1,1))==(32,32,32) and rgba.getpixel((pw//2,ph//2))!=(32,32,32)
  gifloc=composer.locator('.ucBiographyPreview img[alt="GIF test pattern"]');gifloc.scroll_into_view_if_needed();first=gifloc.screenshot()
  animated=False
  for delay in [83,137,211,97,163,251,109,187,309,127,231,173]:
   p.wait_for_timeout(delay)
   if gifloc.screenshot()!=first:animated=True;break
  assert animated
  snap('rich-composer',activity.locator('.ucActivityComposer'))
  p.evaluate('activityFixture.rejectNext=true');activity.get_by_role('button',name='Publish',exact=True).click();activity.locator('.ucActivityComposer .ucActivityError').get_by_text('Revision conflict').wait_for()
  assert area.input_value();request=p.evaluate("activityFixture.calls.filter(x=>x.op==='create').at(-1).p.requestId")
  activity.get_by_role('button',name='Publish',exact=True).click();feed.locator('.ucActivity-post').filter(has_text='Accent text').first.wait_for()
  assert p.evaluate("activityFixture.calls.filter(x=>x.op==='create').at(-1).p.requestId")==request;assert p.evaluate("activityFixture.headers.every(h=>h.name==='Authorization'&&h.value==='Bearer synthetic-activity-token')")
  new=feed.locator('.ucActivity-post').filter(has_text='Accent text').first;assert new.locator('.ucBioProfileAccent').evaluate('e=>getComputedStyle(e).color')=='rgb(181, 162, 245)'
  assert new.locator('img.ucAFMImage').count()==2
  # Persisted semantic accent follows equipped profile change, body remains identical.
  source=p.evaluate("activityFixture.rows.find(x=>x.body.includes('Accent text')).body")
  # The standalone Activity slice tests actual existing local profile-accent inheritance;
  # account-backed accent is the separate full-profile release's feature.
  p.evaluate("localStorage.setItem('uc-profile-v1:'+UC.uid,JSON.stringify({profilePresentation:{accent:'#8CD7B1'}}));applyMember(UC.self)")
  assert new.locator('.ucBioProfileAccent').evaluate('e=>getComputedStyle(e).color')=='rgb(140, 215, 177)'
  assert p.evaluate("activityFixture.rows.find(x=>x.body.includes('Accent text')).body")==source
  # Author edit, rejection retained, save, delete.
  new.locator('summary').click();new.get_by_role('button',name='Edit',exact=True).click();new.locator('textarea').fill(new.locator('textarea').input_value()+'\nRevised.')
  p.evaluate('activityFixture.rejectNext=true');new.get_by_role('button',name='Save',exact=True).click();new.get_by_text('Revision conflict').wait_for();assert 'Revised.' in new.locator('textarea').input_value()
  p.evaluate('activityFixture.noOpNext=true');new.get_by_role('button',name='Save',exact=True).click();new.get_by_text('Activity action was not confirmed.',exact=False).wait_for();assert 'Revised.' in new.locator('textarea').input_value()
  new.get_by_role('button',name='Save',exact=True).click();feed.get_by_text('Revised.').wait_for()
  new.locator('summary').click();new.get_by_role('button',name='Pin',exact=True).click();new.locator('.ucActivityPin').wait_for();assert p.evaluate("activityFixture.rows.find(x=>x.body.includes('Revised.')).pinned")
  new.locator('summary').click();new.get_by_role('button',name='Delete',exact=True).click();feed.get_by_text('Revised.').wait_for(state='detached')
  # Inbound owner has Remove but not Edit. Actual deletion goes through staged API.
  inbound=feed.locator('.ucActivity-message');inbound.locator('summary').click();assert inbound.get_by_role('button',name='Edit',exact=True).count()==0;assert inbound.get_by_role('button',name='Remove',exact=True).is_visible()
  snap('incoming-public-message',inbound)
  # Selected day through actual heatmap (day includes message+canonical achievement).
  p.get_by_role('tab',name='Main',exact=True).click();p.get_by_label('Activity year').select_option('2026');cell=p.locator('.ucHeatCell[data-date="2026-12-30"]');cell.scroll_into_view_if_needed()
  cell.press('Enter')
  activity.wait_for();feed.locator('.ucActivity-message').wait_for();assert activity.locator('.ucActivityHeader h2').inner_text()=='30 December 2026'
  assert feed.locator('.ucActivityCard').count()==2;assert activity.locator('.ucActivityComposer').is_hidden()
  activity.scroll_into_view_if_needed();snap('selected-day',activity)
  activity.get_by_role('button',name='All activity',exact=True).click();feed.locator('.ucActivity-post').first.wait_for();assert feed.locator('.ucActivityCard').count()==3;assert activity.locator('.ucActivityComposer').is_visible()
  inbound=feed.locator('.ucActivity-message');inbound.locator('summary').click();inbound.get_by_role('button',name='Remove',exact=True).click();inbound.wait_for(state='detached')
  # Visiting another member: sender → recipient, exact target accent, author controls only.
  p.evaluate('showMemberProfile(activityFixture.other)');p.get_by_role('tab',name='Activity',exact=True).click();feed.locator('.ucActivity-post').wait_for();assert feed.locator('.ucActivity-post summary').count()==0
  composer=activity.locator('.ucActivityComposer .ucPostEditor');area=composer.get_by_label('Public message')
  area.fill('Hello public profile');area.evaluate('(e)=>{e.setSelectionRange(0,e.value.length);e.dispatchEvent(new Event("select"))}');composer.get_by_role('button',name='Profile Accent',exact=True).click()
  activity.get_by_role('button',name='Send message',exact=True).click();message=feed.locator('.ucActivity-message');message.wait_for();assert 'Fixture player → Fixture visitor' in message.text_content();assert message.locator('.ucBioProfileAccent').evaluate('e=>getComputedStyle(e).color')=='rgb(140, 215, 177)'
  snap('outgoing-public-message',activity)
  message.locator('summary').click();assert message.get_by_role('button',name='Edit').is_visible();assert message.get_by_role('button',name='Delete').is_visible();message.get_by_role('button',name='Delete').click();message.wait_for(state='detached')
  # Empty profile and no invented placeholder records.
  p.evaluate('showMemberProfile(activityFixture.empty)');p.get_by_role('tab',name='Activity',exact=True).click();feed.get_by_text('No activity yet.').wait_for();snap('empty',activity)
  # Service unavailable: preserve actual legacy posts, no visitor message composer.
  p.evaluate('activityFixture.offline=true;showMemberProfile(activityFixture.other)');p.get_by_role('tab',name='Activity',exact=True).click();activity.get_by_text('Public messages and editing are unavailable;',exact=False).wait_for();assert activity.locator('.ucActivityComposer').is_hidden();assert feed.locator('.ucActivity-post').count()==1
  # Direct sanitization of marked Activity source; raw legacy markup still escaped.
  security=p.evaluate('''()=>{const p=document.createElement('div');document.body.append(p);UC.postText(p,ucBiography.encode('<span data-uc-bio-color="accent" style="position:fixed" onclick="alert(1)">safe</span><img src="data:image/svg+xml,bad" onerror="alert(1)"><script>alert(1)</script><a href="javascript:alert(1)">x</a><iframe src="https://example.com"></iframe>','afm',true,'post'));const o={unsafe:p.querySelectorAll('script,iframe,[onclick],[onerror],img,a,[style]').length,accent:p.querySelectorAll('.ucBioProfileAccent').length};p.remove();return o}''')
  assert security=={'unsafe':0,'accent':1},security
  # Exact legacy path with capability off, no API probing; preserve older owner/visitor controls.
  p.evaluate("async()=>{activityFixture.activityEnabled=false;activityFixture.offline=false;await UC.session(null,null);await UC.session(activityFixture.db,{id:activityFixture.owner.id});showMemberProfile(activityFixture.other)}");assert p.evaluate("UC.activityAvailable===false")
  p.get_by_role('tab',name='Activity',exact=True).click();assert activity.locator('.ucActivityComposer').is_hidden();assert feed.locator('.ucActivity-post').count()==1
  before=p.evaluate("activityFixture.calls.filter(x=>x.rpc==='uc_activity_api').length")
  p.get_by_role('tab',name='Main',exact=True).click();p.get_by_role('tab',name='Activity',exact=True).click();assert p.evaluate("activityFixture.calls.filter(x=>x.rpc==='uc_activity_api').length")==before
  assert not err,err;assert not external,external;assert p.locator('#profile').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
  results.append({'viewport':name,'posts':True,'messages':True,'actualCanonicalIcon':True,'dateFilter':True,'empty':True,'legacyFallback':True,'persistentAccent':True,'revisionFailurePreservesDraft':True,'security':security,'errors':err})
  print(name,'PASS',flush=True);c.close()
 browser.close()
(out/'results.json').write_text(json.dumps(results,indent=2));s.shutdown()
