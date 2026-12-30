"""Real main entry point; synthetic public and authenticated fixtures only.
No production traffic, no real profile data, no actual decoration artwork."""
import argparse,json,os,re
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
args=argparse.ArgumentParser();args.add_argument('--screenshots',default='/tmp/uc-profile-main');args.add_argument('--engine',default='chromium');a=args.parse_args();OUT=Path(a.screenshots);OUT.mkdir(parents=True,exist_ok=True)
class H(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def do_GET(self):
  if self.path.startswith('/Ultimate-Completionist/'):self.path=self.path[len('/Ultimate-Completionist'):]
  return super().do_GET()
s=ThreadingHTTPServer(('127.0.0.1',0),partial(H,directory=str(ROOT)));Thread(target=s.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{s.server_port}/Ultimate-Completionist/'
# Synthetic SVGs only; remote image fixture never contacts a third party.
face='<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128"><rect width="128" height="128" fill="#232323"/><circle cx="64" cy="48" r="25" fill="#bcbcbc"/><path d="M22 124q0-46 42-46t42 46" fill="#bcbcbc"/></svg>'
deco='<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128"><circle cx="64" cy="64" r="59" stroke="#fff" stroke-width="4" fill="none"/></svg>'
results=[]
with sync_playwright() as pw:
 kw={}
 if a.engine=='chromium':
  if os.environ.get('CHROMIUM_PATH'):kw['executable_path']=os.environ['CHROMIUM_PATH']
  kw['args']=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--mute-audio']
 b=getattr(pw,a.engine).launch(**kw)
 for device,w,h in [('mobile',390,844),('desktop',1440,900),('narrow',320,640),('landscape',844,390)]:
  c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=w<500,is_mobile=w<500,reduced_motion='reduce');p=c.new_page();err=[];external=[];p.on('pageerror',lambda e:err.append(str(e)))
  def route(r):
   u=r.request.url
   if u.startswith(base) and r.request.method=='GET' and not re.search(r'\.(mp3|ogg|wav)(?:\?|$)',u):r.continue_()
   elif u.startswith('https://fixture.invalid/banner.svg'):r.fulfill(path=str(ROOT/'profile-night.svg'),content_type='image/svg+xml')
   elif u.startswith('https://fixture.invalid/avatar.svg'):r.fulfill(body=face,content_type='image/svg+xml')
   elif u.startswith(('https://discord-decoration.art/decorations/','https://cdn.discordapp.com/avatar-decoration-presets/')):
    if 'victory_crown.png' in u:r.fulfill(body=deco,content_type='image/svg+xml')
    else:r.abort()
   elif not u.startswith(('data:','blob:')):external.append(u);r.abort()
   else:r.continue_()
  c.route('**/*',route);p.add_init_script("localStorage.setItem('uc-audio','off')");p.goto(base,wait_until='domcontentloaded');p.wait_for_timeout(500);print("INIT",device,p.url,p.evaluate("({UC:!!window.UC,questStore:!!window.questStore,openProfile:!!window.openProfile,ready:document.readyState})"),err,flush=True);p.wait_for_function("!!(window.UC&&window.questStore&&window.openProfile)",timeout=10000)
  p.locator('#menuScene nav a[href="#profile"]').click();p.locator('#profile[aria-hidden="false"]').wait_for()
  def shot(label):
   if device in ['desktop','mobile']:
    p.evaluate('document.fonts.ready');p.mouse.move(1,1);p.screenshot(path=str(OUT/f'{device}-{label}.png'))
  assert p.locator('#pTabs button').all_inner_texts()==['Main','Completionist','Activity'];assert p.locator('.profileSummary>.pGrid').is_visible();stats=p.locator('.profileSummary>.pGrid').inner_text();assert 'Tier' in stats and 'Streak' in stats and 'Global rank' in stats;widths=p.locator('#pTabs button').evaluate_all('(xs)=>xs.map(x=>x.getBoundingClientRect().width)');assert max(widths)-min(widths)<2 and abs(sum(widths)-p.locator('#pTabs').bounding_box()['width'])<=4,widths;shot('guest-main')
  # Shared compact identity and stats: side by side at desktop/tablet widths,
  # contiguous stacked rows at narrow widths. Preserve the editable sizes.
  header=p.locator('#identity').bounding_box();meta=p.locator('.profileIdentityMeta').bounding_box();rank_grid=p.locator('.profileSummary>.pGrid').bounding_box();cover=p.locator('#identity .sky').bounding_box()
  assert abs(cover['height']-(220 if w>=760 else 121))<=3,(device,cover)
  assert p.locator('#identity').evaluate('(e)=>getComputedStyle(e).backgroundColor')=='rgb(0, 0, 0)'
  if w>=760:
   assert rank_grid['y']<header['y']+header['height'] and rank_grid['x']>=meta['x']+meta['width']-3,(device,meta,rank_grid)
   assert abs(rank_grid['y']+rank_grid['height']-(header['y']+header['height']))<25,(device,header,rank_grid)
  else:
   assert abs(rank_grid['y']-(header['y']+header['height']))<=2,(device,header,rank_grid)
  assert p.locator('.profileEditAction').get_attribute('aria-label')=='Edit Profile'
  p.get_by_role('button',name='Completionist',exact=True).click();assert p.locator('.profileSummary>.pGrid').is_visible();assert p.locator('.profileSummary>.pGrid').inner_text()==stats;assert p.locator('.profileSummary>.xp').is_visible();assert p.locator('.domainList').count()==1;assert p.locator('.radar').count()==1;p.get_by_role('button',name='Hall of Fame',exact=True).click();assert p.locator('.shelf').count()>=1;p.locator('#pBack').click()
  # Public viewing, with real legacy text, actual server-provided reason shape and fixture posts.
  member={'id':'fixture-member','player_id':42,'name':'Fixture player','reason':'Verified fixture','founder':False,'bio':':: __Original underline__\n  preserved  ','status':'Synthetic status','appearance':{'region':'IE','avatar':'https://fixture.invalid/avatar.svg','banner':'https://fixture.invalid/banner.svg','frame':'Fortnite Victory Crown'},'title':{'id':'award-a','name':'Fixture title','detail':'Example earned title','color':'#f29ba2'},'posts':[{'id':'p-a','author':'fixture-member','body':'A pinned post **bold**','pinned':True,'created':'2026-12-26T12:00:00Z'},{'id':'p-b','author':'fixture-member','body':'Another post','pinned':False,'created':'2026-12-25T12:00:00Z'}],'progress':{'entries':{},'daily':{},'records':{}},'verified':[]}
  p.evaluate('m=>showMemberProfile(m)',member);p.locator('#profile[aria-hidden="false"]').wait_for();assert p.locator('.profileBio u').inner_text()=='Original underline';assert p.locator('.profileMainPin').inner_text().find('A pinned post')>=0;assert p.locator('.profileMainPin .profilePostByline').count()==1;assert p.locator('#identity .ucCheck svg').count()==1
  assert p.locator('#identity .ucCheck').evaluate('(e)=>getComputedStyle(e).backgroundColor') in ['rgba(0, 0, 0, 0)','transparent'];assert p.locator('#identity .ucCheck svg').evaluate('(e)=>e.getBoundingClientRect().width')>=18
  assert not p.locator('#profilePlayerId').is_visible();p.locator('.playerIdDetails summary').click();assert '000042' in p.locator('#profilePlayerId').inner_text();p.locator('.playerIdDetails summary').click();p.locator('#pScroll').evaluate('(e)=>e.scrollTop=0');shot('verified-public')
  public_stats=p.locator('.profileSummary>.pGrid').inner_text();p.get_by_role('button',name='Activity',exact=True).click();assert p.locator('.profileSummary>.pGrid').is_visible();assert p.locator('.profileSummary>.pGrid').inner_text()==public_stats;assert not p.locator('.profileSummary>.xp').is_visible();assert p.locator('#pContent .ucCard').count()==2;p.locator('#pBack').click()
  # Synthetic authenticated UI fixture only; true adapter verified separately in VM tests.
  p.evaluate("""m=>{const actual=UC;window.profileFixtureCalls=[];window.UC={...actual,uid:m.id,self:{role:'Member',profile:m,titles:[m.title,{id:'award-b',name:'Another title',detail:'Second owned title',color:'#9cf2c5'}]},publishProgress:async()=>true,saveProfile:async(change,uid)=>{if(uid!==m.id)throw Error('wrong account');profileFixtureCalls.push(change);Object.assign(m,change.name!==undefined?{name:change.name}:{},change.status!==undefined?{status:change.status}:{},change.bio!==undefined?{bio:change.bio}:{});Object.assign(m.appearance,change.appearance||{});if('titleId' in change)m.title=UC.self.titles.find(x=>x.id===change.titleId)||null;applyMember(UC.self);return true},togglePostPin:async(id,uid)=>{if(uid!==m.id)throw Error('wrong account');const post=m.posts.find(p=>p.id===id);post.pinned=!post.pinned;applyMember(UC.self);return post.pinned}};questStore.select('uc-quests-v1:'+m.id);questStore.setReady();applyMember(UC.self);openProfile()}""",member)
  p.locator('#profile[aria-hidden="false"]').wait_for();p.locator('#titleBadge').click();assert p.locator('.profileTitleList .ucAwardTitle').count()==2;p.get_by_label('Search titles').fill('Another');assert p.locator('.profileTitleList .ucAwardTitle').count()==1;shot('awarded-title-picker');p.locator('.profileTitleList .profileTitleOption').click();assert 'Another title' in p.locator('#titleBadge').inner_text();assert p.evaluate('profileFixtureCalls.at(-1).titleId')=='award-b'
  p.locator('#identity .sky button').click();p.locator('.profileEditorPanel[open]').wait_for();assert p.locator('.profileEditorTabs button').all_inner_texts()==['Avatar','Banner','Status','Bio','Pinned','Colour'];shot('real-editor')
  p.get_by_role('button',name='Decoration ›',exact=True).click();assert '82 existing' in p.locator('.profileCurrentDecoration').inner_text();p.locator('.profileEditorPage:visible .frames button').filter(has_text='Victory Crown').wait_for() if p.locator('.profileEditorPage:visible .frames button').filter(has_text='Victory Crown').count() else None
  p.get_by_label('Search decorations').fill('Victory Crown');p.locator('.frames button').filter(has_text='Fortnite Victory Crown').wait_for();p.wait_for_function("document.querySelector('.frames button[aria-pressed=true] img.decoration')?.naturalWidth>0");shot('legacy-decoration-fixture');p.get_by_label('Search decorations').fill('Lunar Flowers');p.locator('.frames button').filter(has_text='Lunar Flowers').wait_for();p.wait_for_function("[...document.querySelectorAll('.frames button')].find(x=>x.textContent.includes('Lunar Flowers'))?.textContent.includes('Preview unavailable')");assert p.locator('.frames button').filter(has_text='Lunar Flowers').is_disabled();p.get_by_role('button',name='Retry visible previews',exact=True).click();assert 'Fortnite Victory Crown' in p.locator('.profileCurrentDecoration').inner_text();shot('unavailable-decoration')
  p.get_by_role('button',name='‹ Back to avatar',exact=True).click();p.get_by_role('button',name='Status',exact=True).click();p.get_by_role('button',name='Country ›',exact=True).click();p.get_by_label('Search country or region').fill('Japan');p.get_by_role('button',name='Japan',exact=True).click();p.locator(".profileEditorPage:visible button:visible").filter(has_text="‹ Back to status").click()
  # No status/bio modifications: save must transmit only country.
  p.get_by_role('button',name='Bio',exact=True).click();assert p.locator('.ucRichToolbar button').count()==16;assert p.locator('.ucRichToolbar button[aria-label="Code"]').is_enabled();assert p.get_by_label('Bio formatting').input_value()=='legacy';assert p.locator('.profileEditorPage:visible .ucAFM u').inner_text()=='Original underline';shot('legacy-bio-editor');p.locator('.profileEditorFooter button').filter(has_text='Save').click();assert p.evaluate("JSON.stringify(profileFixtureCalls.at(-1))")==json.dumps({'appearance':{'region':'JP'}},separators=(',',':'))
  assert p.locator('#identity').inner_text().find('Japan')>=0;assert p.locator('.profileBio u').inner_text()=='Original underline';p.evaluate("()=>{UC.self.profile.appearance.frame='Retired frame fixture';applyMember(UC.self)}");p.locator('#identity .sky button').click();p.get_by_role('button',name='Decoration ›',exact=True).click();assert 'Retired frame fixture' in p.locator('.profileCurrentDecoration').inner_text();assert 'retained' in p.locator('.profileCurrentDecoration').inner_text();p.locator('.profileEditorFooter button').filter(has_text='Cancel').click();assert p.evaluate("UC.self.profile.appearance.frame")=='Retired frame fixture'
  p.locator('#identity .sky button').click();p.get_by_role('button',name='Pinned',exact=True).click();p.locator('.profilePinRow button').filter(has_text=re.compile(r'^Unpin on Save$')).click();assert p.evaluate('UC.self.profile.posts[0].pinned')==True
  p.locator('.profileEditorFooter button').filter(has_text='Cancel').click();assert p.locator('.profileMainPin').count()==1
  p.locator('#identity .sky button').click();p.get_by_role('button',name='Pinned',exact=True).click();p.locator('.profilePinRow button').filter(has_text=re.compile(r'^Unpin on Save$')).click();p.locator('.profileEditorFooter button').filter(has_text='Save').click();assert not p.locator('.profileMainPin').count()
  p.locator('#identity .sky button').click();p.get_by_role('button',name='Banner',exact=True).click();p.get_by_role('slider',name='Banner height').fill('180');before=p.evaluate('profileFixtureCalls.length');p.locator('.profileEditorFooter button').filter(has_text='Save').click();assert p.evaluate('profileFixtureCalls.length')==before;actual=p.locator('#identity .sky').bounding_box()['height'];assert abs(actual-(99 if w<=759 else 180))<=3,(device,actual)
  # Switching format is only persisted on explicit Save. Compatibility mode keeps legacy text unchanged.
  p.locator('#identity .sky button').click();p.get_by_role('button',name='Bio',exact=True).click();p.get_by_label('Bio formatting').select_option('afm');assert p.locator('.ucRichToolbar button[aria-label="Underline (legacy only)"]').is_disabled();assert p.locator('.profileEditorPage:visible .ucAFM strong').inner_text()=='Original underline';p.locator('.profileEditorFooter button').filter(has_text='Cancel').click();assert p.locator('.profileBio u').inner_text()=='Original underline'
  p.locator('#identity .sky button').click();p.get_by_role('button',name='Bio',exact=True).click();p.get_by_label('Bio formatting').select_option('afm');draft='~~~__Centered title__~~~\nimg47%(https://fixture.invalid/avatar.svg) img47%(https://fixture.invalid/avatar.svg)\nSecond line\n\n- Item\n  - Nested\n\n~!Hidden secret ![Hidden image](https://fixture.invalid/hidden.svg)!~';p.get_by_label('Public bio').fill(draft);assert p.locator('.profileEditorPage:visible .ucAFM strong').inner_text()=='Centered title';assert p.locator('.profileEditorPage:visible .ucAFM img.ucAFMImage').count()==2;assert p.locator('.profileEditorPage:visible .ucAFM img.ucAFMImage').first.evaluate('(e)=>getComputedStyle(e).verticalAlign')=='baseline';shot('afm-editor');p.locator('.profileEditorFooter button').filter(has_text='Save').click();assert p.evaluate('profileFixtureCalls.at(-1).bio')==p.evaluate('s=>ucAFM.encode(s,"afm")',draft);assert p.locator('.profileBio .ucAFM strong').inner_text()=='Centered title';assert p.locator('.profileBio .ucAFM img.ucAFMImage').count()==2;assert p.locator('.profileBio .ucAFM img.ucAFMImage').first.evaluate('(e)=>getComputedStyle(e).verticalAlign')=='baseline';assert p.locator('.profileBio .ucAFM ul ul li').inner_text()=='Nested';p.locator('#pScroll').evaluate('(e)=>e.scrollTop=0');shot('afm-profile-header');p.locator('.profileBio').scroll_into_view_if_needed();shot('afm-profile-bio')
  p.locator('#identity .sky button').click();p.get_by_role('button',name='Bio',exact=True).click();assert p.get_by_label('Bio formatting').input_value()=='afm';assert p.get_by_label('Public bio').input_value()==draft;p.wait_for_timeout(150);assert not any('fixture.invalid/hidden.svg' in u for u in external),'Spoiler requested before disclosure';p.locator('.profileEditorFooter button').filter(has_text='Cancel').click()
  assert p.locator('#profile').evaluate('e=>e.scrollWidth<=e.clientWidth+1');assert not err,err
  results.append({'viewport':device,'primary_tabs':True,'completionist_panels_preserved':True,'legacy_bio':True,'verified_server_badge':True,'actual_owned_titles_fixture':True,'legacy_decoration_catalogue':82,'appearance_only_changes':True,'pin_owner_fixture':True,'pin_cancel_preserves':True,'page_errors':err,'production_requests_made':False});c.close()
 b.close()
(OUT/'profile-main-results.json').write_text(json.dumps(results,indent=2));print(json.dumps(results));s.shutdown()
