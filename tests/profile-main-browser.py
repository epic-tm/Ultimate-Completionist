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
  assert p.locator('#pTabs button .v5Label').all_text_contents()==['Main','Completionist','Activity'];assert p.locator('#identity .v12Stats').is_visible();stats=p.locator('#identity .v12Stats').inner_text();assert all(x in stats.lower() for x in ('tier','momentum','global rank'));widths=p.locator('#pTabs button').evaluate_all('(xs)=>xs.map(x=>x.getBoundingClientRect().width)');assert widths[1]>widths[2]>widths[0] and abs(sum(widths)-p.locator('#pTabs').bounding_box()['width'])<=40,widths;shot('guest-main')
  p.get_by_role('tab',name='Completionist',exact=True).click();assert p.locator('#identity .v12Stats').is_visible();assert p.locator('#identity .v12Stats').inner_text()==stats;assert not p.locator('.v5CompletionProgress').is_visible();assert p.locator('.ucOverviewRow').count()==7;assert p.locator('.ucOverviewRadar').count()==1;assert p.locator('.ucCompletionLegacy').count()==1;p.locator('.ucCompletionLegacy summary').click();p.get_by_role('button',name='Dailies calendar',exact=True).click();assert p.locator('#pHeat .heatCell').count()==371;p.get_by_role('button',name='Hall of Fame',exact=True).click();assert p.locator('.shelf').count()>=1;p.locator('#pBack').click()
  # Public viewing, with real legacy text, actual server-provided reason shape and fixture posts.
  member={'id':'fixture-member','player_id':42,'name':'Fixture player','reason':'Verified fixture','founder':False,'bio':':: __Original underline__\n  preserved  ','status':'Synthetic status','appearance':{'region':'IE','avatar':'https://fixture.invalid/avatar.svg','banner':'https://fixture.invalid/banner.svg','frame':'Fortnite Victory Crown'},'title':{'id':'award-a','name':'Fixture title','detail':'Example earned title','color':'#f29ba2'},'posts':[{'id':'p-a','author':'fixture-member','body':'A pinned post **bold**','pinned':True,'created':'2026-12-26T12:00:00Z'},{'id':'p-b','author':'fixture-member','body':'Another post','pinned':False,'created':'2026-12-25T12:00:00Z'}],'progress':{'entries':{},'daily':{},'records':{}},'verified':[]}
  p.evaluate('m=>showMemberProfile(m)',member);p.locator('#profile[aria-hidden="false"]').wait_for();assert p.locator('.profileBio u').inner_text()=='Original underline';assert p.locator('.profileMainPin').count()==0;assert p.locator('.profileMainPosts').count()==0;assert p.locator('#identity .ucCheck .ucVerifiedAsset').count()==1
  assert p.locator('#identity .ucCheck').evaluate('(e)=>getComputedStyle(e).backgroundColor') in ['rgba(0, 0, 0, 0)','transparent'];assert p.locator('#identity .ucCheck .ucVerifiedAsset').evaluate('(e)=>e.getBoundingClientRect().width')==22;assert p.locator('#identity .ucCheck .ucVerifiedAsset').evaluate('(e)=>e.complete&&e.naturalWidth>0&&e.getAttribute("src").includes("verified.png")');assert p.locator('#identity .v12NameEnd .ucCheck').evaluate('(e)=>getComputedStyle(e).marginLeft')=='6px'
  assert p.locator('#profilePlayerId').is_visible();assert p.locator('#profilePlayerId').inner_text()=='ID 000042';p.locator('#pScroll').evaluate('(e)=>e.scrollTop=0');shot('verified-public')
  public_stats=p.locator('#identity .v12Stats').inner_text();p.get_by_role('tab',name='Activity',exact=True).click();assert p.locator('#identity .v12Stats').is_visible();assert p.locator('#identity .v12Stats').inner_text()==public_stats;assert not p.locator('.v5CompletionProgress').is_visible();assert p.locator('#pContent .ucCard').count()==2;assert 'A pinned post' in p.locator('#pContent .ucCard').first.inner_text() and 'Pinned' in p.locator('#pContent .ucCard').first.inner_text();p.locator('#pBack').click()
  # Synthetic authenticated UI fixture only; true adapter verified separately in VM tests.
  p.evaluate("""m=>{const actual=UC;window.profileFixtureCalls=[];window.UC={...actual,uid:m.id,self:{role:'Member',profile:m,titles:[m.title,{id:'award-b',name:'Another title',detail:'Second owned title',color:'#9cf2c5'}]},publishProgress:async()=>true,saveProfile:async(change,uid)=>{if(uid!==m.id)throw Error('wrong account');profileFixtureCalls.push(change);if(window.profileFixtureNoop)return true;Object.assign(m,change.name!==undefined?{name:change.name}:{},change.status!==undefined?{status:change.status}:{},change.bio!==undefined?{bio:change.bio}:{});Object.assign(m.appearance,change.appearance||{});if('titleId' in change)m.title=UC.self.titles.find(x=>x.id===change.titleId)||null;applyMember(UC.self);return true},togglePostPin:async(id,uid)=>{if(uid!==m.id)throw Error('wrong account');const post=m.posts.find(p=>p.id===id);post.pinned=!post.pinned;applyMember(UC.self);return post.pinned}};questStore.select('uc-quests-v1:'+m.id);questStore.setReady();applyMember(UC.self);openProfile()}""",member)
  p.locator('#profile[aria-hidden="false"]').wait_for()
  def menu():
   p.locator('#identity .v12Edit').click();p.locator('.ucDefEditor[open][data-editor-page=menu]').wait_for()
  def close():p.get_by_role('button',name='Close Edit Profile').click()
  def apply():
   p.locator('.ucDefApply').click();p.locator('.ucDefEditor[data-editor-page=menu]').wait_for()
  def choose(name):p.get_by_role('button',name=name,exact=True).click()
  p.locator('#titleBadge').click();p.get_by_label('Search available titles').fill('Another');assert p.locator('.ucDefChoices .ucDefOption').count()==1;shot('awarded-title-picker');p.locator('.ucDefChoices .ucDefOption').click();apply();close();assert 'Another title' in p.locator('#titleBadge').inner_text();assert p.evaluate('profileFixtureCalls.at(-1).titleId')=='award-b'
  menu();assert p.locator('.ucDefRow').evaluate_all('(xs)=>xs.map(x=>x.dataset.setting)')==['name','title','status','country','avatar','decoration','banner','biography'];assert not p.locator('input[type=file]').count();shot('real-editor')
  choose('Avatar Decoration');assert '82 decoration' in p.locator('.uc-deco-count').inner_text();assert 'Saved decorations' not in p.locator('.uc-deco-filter').inner_text();assert not p.locator('.uc-deco-save').is_visible()
  p.get_by_label('Search decorations or collections').fill('Victory Crown');p.locator('[data-deco-name="Fortnite Victory Crown"]').click();p.wait_for_function("document.querySelector('.uc-deco-status')?.dataset.state==='ready'");shot('legacy-decoration-fixture')
  p.get_by_label('Search decorations or collections').fill('Lunar Flowers');p.locator('[data-deco-name="Lunar Flowers"]').click();p.wait_for_function("document.querySelector('.uc-deco-status')?.dataset.state==='failed'");assert not p.locator('.ucDefApply').is_enabled();shot('unavailable-decoration');p.get_by_role('button',name='Cancel',exact=True).click()
  choose('Display Name');p.locator('.ucDefContent').get_by_label('Display Name',exact=True).fill('Updated fixture');p.evaluate('window.profileFixtureNoop=true');p.locator('.ucDefApply').click();p.locator('.ucDefMessage').filter(has_text='not confirmed').wait_for();assert p.locator('.ucDefContent').get_by_label('Display Name',exact=True).input_value()=='Updated fixture';assert p.evaluate('UC.self.profile.name')=='Fixture player';p.evaluate('window.profileFixtureNoop=false');apply();assert p.evaluate('UC.self.profile.name')=='Updated fixture'
  choose('Status');p.locator('.ucDefContent').get_by_label('Status',exact=True).fill('Updated status');apply();assert p.evaluate('UC.self.profile.status')=='Updated status'
  choose('Country');p.get_by_label('Search countries or regions').fill('Japan');p.locator('.ucDefChoices button').filter(has_text='Japan').click();apply();assert p.evaluate("JSON.stringify(profileFixtureCalls.at(-1))")==json.dumps({'appearance':{'region':'JP'}},separators=(',',':'))
  choose('Biography');assert p.locator('.ucBiographyTools button').count()==13;assert p.get_by_label('Bio formatting').input_value()=='legacy';assert p.locator('.ucDefContent .ucAFM u').inner_text()=='Original underline';shot('legacy-bio-editor');p.get_by_role('button',name='Cancel',exact=True).click()
  choose('Title');p.get_by_label('Search available titles').fill('None');p.locator('.ucDefChoices .ucDefOption').click();apply();assert p.locator('#titleBadge').is_hidden();close()
  assert p.locator('#identity').inner_text().find('Japan')>=0;assert p.locator('.profileBio u').inner_text()=='Original underline';assert p.evaluate('UC.self.profile.posts[0].pinned')==True
  p.evaluate("()=>{UC.self.profile.appearance.frame='Retired frame fixture';applyMember(UC.self)}");menu();choose('Avatar Decoration');assert 'retained' in p.locator('.uc-deco-status').inner_text();p.get_by_role('button',name='Cancel',exact=True).click();assert p.evaluate("UC.self.profile.appearance.frame")=='Retired frame fixture'
  # Genuine URL replacement only, current custom presentation and local profile data retained.
  close();p.evaluate("""()=>{UC.self.profile.appearance.profilePresentation={avatarSize:132,bannerHeight:180,bannerZoom:140,bannerX:40,bannerY:20,nameStyle:'Condensed',nameColor:'#FFB8A4'};UC.self.profile.appearance.profileSocials={Discord:'https://fixture.invalid/social'};applyMember(UC.self)}""")
  assert p.locator('#identity').get_attribute('data-name-style')=='Condensed';menu();choose('Banner');assert not p.locator('.ucDefContent input[type=range],.ucDefContent input[type=file]').count();p.get_by_label('Banner image URL').fill('javascript:alert(1)');assert p.locator('.ucDefApply').is_disabled();p.get_by_label('Banner image URL').fill('https://fixture.invalid/banner.svg?new=1');p.locator('.ucDefApply:enabled').wait_for();apply();assert p.evaluate('profileFixtureCalls.at(-1).appearance.banner')=='https://fixture.invalid/banner.svg?new=1';assert p.evaluate('UC.self.profile.appearance.profilePresentation.bannerZoom')==140;assert p.evaluate('UC.self.profile.appearance.profileSocials.Discord')=='https://fixture.invalid/social';assert p.locator('#identity .sky img').evaluate('e=>e.style.transform')=='scale(1.4)'
  choose('Biography');p.locator('.ucBiographySyntax summary').click();p.get_by_label('Bio formatting').select_option('afm');assert p.locator('.ucDefContent .ucAFM strong').inner_text()=='Original underline';p.once('dialog',lambda d:d.accept());p.get_by_role('button',name='Cancel',exact=True).click();assert p.locator('.profileBio u').inner_text()=='Original underline'
  choose('Biography');p.locator('.ucBiographySyntax summary').click();p.get_by_label('Bio formatting').select_option('afm');draft='~~~__Centered title__~~~\nimg47%(https://fixture.invalid/avatar.svg) img47%(https://fixture.invalid/avatar.svg)\nSecond line\n\n- Item\n  - Nested\n\n~!Hidden secret ![Hidden image](https://fixture.invalid/hidden.svg)!~';p.get_by_label('Public bio').fill(draft);assert p.locator('.ucDefContent .ucAFM strong').inner_text()=='Centered title';assert p.locator('.ucDefContent .ucAFM img.ucAFMImage').count()==2;shot('afm-editor');apply();close();assert p.evaluate('profileFixtureCalls.at(-1).bio')==p.evaluate('s=>ucAFM.encode(s,"afm")',draft);assert p.locator('.profileBio .ucAFM strong').inner_text()=='Centered title';assert p.locator('.profileBio .ucAFM ul ul li').inner_text()=='Nested';p.locator('#pScroll').evaluate('(e)=>e.scrollTop=0');shot('afm-profile-header');p.locator('.profileBio').scroll_into_view_if_needed();shot('afm-profile-bio')
  menu();choose('Biography');assert p.get_by_label('Bio formatting').input_value()=='afm';assert p.get_by_label('Public bio').input_value()==draft;p.wait_for_timeout(150);assert not any('fixture.invalid/hidden.svg' in u for u in external);p.get_by_role('button',name='Cancel',exact=True).click();close()
  assert p.locator('#profile').evaluate('e=>e.scrollWidth<=e.clientWidth+1');assert not err,err
  results.append({'viewport':device,'primary_tabs':True,'completionist_panels_preserved':True,'legacy_bio':True,'verified_server_badge':True,'actual_owned_titles_fixture':True,'legacy_decoration_catalogue':82,'appearance_only_changes':True,'pin_retained_in_activity_only':True,'legacy_only_editor':True,'page_errors':err,'production_requests_made':False});c.close()
 b.close()
(OUT/'profile-main-results.json').write_text(json.dumps(results,indent=2));print(json.dumps(results));s.shutdown()
