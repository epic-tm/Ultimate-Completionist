"""Real main entry point; synthetic public and authenticated fixtures only.
No production traffic or real profile data. Legacy art is fixture-only; reviewed local thumbnails may load."""
import argparse,hashlib,json,os,re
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

# Exact 82 pre-update legacy records and all 86 reviewed stable content IDs.
EXPECTED_LEGACY_SHA256='5d13b55e5ea9efa1e3e92afe6f4388c4881b6923cbcab55df3dbd6aa11ed8e3a'
EXPECTED_VERIFIED_KEYS=[
 'uc-deco:016d90f946a3e92f869675f133fc44ee16c8c4df7c3c6f565ad6aed3896fb33a',
 'uc-deco:03beebcd64df169e204072d73978d37f2ca6ffa1a0ef8e78006a172c1a2804fc',
 'uc-deco:03dd6cb4ebee8ec6f7f97303a78529edef39b6f2ecf9f279ee68511734235967',
 'uc-deco:06ffc3b29b8fd42adbfd4c200d52d2488b645925f9cd1752f8ad24dc7f3c17e1',
 'uc-deco:0a9e647aa89b2924788ca3da05d46c14611d9722e1f13d47a876952863e20b69',
 'uc-deco:0c17bfb16601a3d97affa95834100dfba100882b921c6bb68a45c0a13bf84060',
 'uc-deco:0efd99049ba4422c014dcab8794c21131b10266c2a6b0a779e6c24f8f67849c7',
 'uc-deco:0fe9f273e451f5c8926e098f8cf07708dc73ac8fb1828d9d7a7496c5812b891d',
 'uc-deco:11267829da87dfed68e1b770b95b75379e720edd84eecf417c2290653fdf6a65',
 'uc-deco:12c8c0f0c7ff9274b4a587e499209b6556bec7b7204ff8ef557d70d36ba99946',
 'uc-deco:17ba7f90f963524aeb282cf5f10220dcff17c4f457b8046874d3b2afed5d6c03',
 'uc-deco:1a6f8a4edb36e5ebb624bb2bd3af666834fce6d9f9afd2fbb7000c41679fb6ee',
 'uc-deco:1c897bbffd43986357de30fb8861af8ba369ac5bb7ff70e056e3b3bcb81c5241',
 'uc-deco:1cd5f4f813d979afec3c573c627f758182ff2eea695afee56eaee16d66e95e50',
 'uc-deco:203114e093987dba6c8e5a6b87bf4d21f747ce5d48a27e4757adc9e53241e69b',
 'uc-deco:22a17a1378cee2ea4b34978f0197c0c41f13adf8df069760355cb4135bf5f45a',
 'uc-deco:24fe7f08d19eee59020f2d9a842442c756bb1ca9140cb95218e6f5154e37d42e',
 'uc-deco:2b30b2cd70e0dd1544a2c72c0127daef12f61466dd189fd79714fab2eab2d4bb',
 'uc-deco:2c3047b0dbeb331ce57fa6763b52b495111f74b229c19af822641b62de358c14',
 'uc-deco:2f14d4e1f8bec38bde304fa4032c84d681f9dc90f3404b095b2cecbe7982e3d5',
 'uc-deco:33418982fad005186b114a8b074c540c44d8beafde4803e96441943e73f3d677',
 'uc-deco:37503d7fe11ec1f1ad2dea8b26b6bfcead38d0ab9dbf5d2b3e3ceefb454b948e',
 'uc-deco:375a9e45456821e011da234fe6c8909f92e4fe3a0c2ed02303445e754dd10000',
 'uc-deco:38b35346107afa4f1fe90f5dbe3b62370cd539be364c51412d21b9734ef96c43',
 'uc-deco:39bcb5053b8a4ba9f93844692d8d227ee69d80bbb198f55c75f3db10d8592cee',
 'uc-deco:39e396cfbbb67f68899b3d68b1edd0f60a5078f0bcbde185320b29b57bb67279',
 'uc-deco:3d04ca150c57234d7299c194d1d7cf5ad8a0e21417bffd6985f36ca8512d7dcb',
 'uc-deco:41971fdb34e8bb598b0c96e88a5b62a15312f8342b7fad161f4e896084286ec6',
 'uc-deco:42be6e24cf84b163e15ca0092796e69e2d1e7cb62d1e2ed98a6442d491d2577d',
 'uc-deco:44c4a36e9c57ff461a0261e481f3cdb1235130288838b8774f2657c6f33beb00',
 'uc-deco:53123a5bc0ef64508a6850608e7d37d74fc54181e0a951cd291371e9c69a7949',
 'uc-deco:55d6b2b5fa91693c8a5153870c0e91faa1d00179bf2f14e6252b5010d733a68c',
 'uc-deco:56f64a2e154b18720c713053eb95eb5b8b0a16e0b35339b48ae69cd0d7543ad5',
 'uc-deco:5dc1b31629b768e1cd7e6cb3f487a31552b3562536033b82804368c7c58151a2',
 'uc-deco:63875fc90d456c19e59a3a07368cb2c740bf3f2fc09c9c09ff25973c9f1f47b9',
 'uc-deco:6b46f9a147f9b5dea88e9f0123b88e538c1fda74abb4423786ef51871aff46a5',
 'uc-deco:6c38520d835ad01e512de2681c93614da3283d03742dec4bfba3e1d3bc77ffe0',
 'uc-deco:71d7d2c6f0f751e6dbe0ea5be06116be2fd15f59e8847f96a94d93dea5ce95e3',
 'uc-deco:764e1c4126ad002a47d531753b8d55509bbd9bb7445c39bd42b144346276d566',
 'uc-deco:7781ecb95114f165040bf7ca5ec8f8115569d35486a224c197b1215b9f5a3562',
 'uc-deco:77e1e8bb3d255f9fc84c0bab87f31f41ad599c23709a7dc64b3a03c2978f3578',
 'uc-deco:791766b3ef1c888f8e4e474a7a7f0e24fb30fa355c76d8cc1b86521d6261be3f',
 'uc-deco:7921f66648461e434fbfa77824401a1e06a0590a5f0e0631bec36e538fb8ab80',
 'uc-deco:8005d7f7cce386a8a76bca1e303e707f624a787f6c78138f0fac5dc1d1e6f8cc',
 'uc-deco:8057f2105572d227695047eff2dba2f3f983294eb1788a41ac3d80db6854c29f',
 'uc-deco:843251f97ab7d4c1d9dfe640c45a99d920561a907bf0a58f67874fd66f3d69e7',
 'uc-deco:890572ee9ad00e61488e0eb93ce4cc34baa4885e5ff0c04518fcf75d2eaf5773',
 'uc-deco:896ad29082aec785a08511eb61001757fdfafeadd6e7fc2b6fa78fda77c64d6b',
 'uc-deco:8cb3a03de3da8780dd68b05504e0f57609c9c47595293cd7d47e135ee5423eef',
 'uc-deco:921790c83cee6241402c64bdfe9fff91f1b7b68640f60d0dc8eb2859dc5d5767',
 'uc-deco:930208af39315a28be115f949d7ab7bb54aa54302eae3118f5baa681313d6a71',
 'uc-deco:9b613118437b6ae5ca45120751ce04de12c329a6ca32a1e674eb1797a821d082',
 'uc-deco:9ce8bca0e584f557cf69d6f61deb1a6580eb01eba84c68052de97f773f0ff668',
 'uc-deco:9e013d6940952f758a96bc1f787db2e070a4e2aea068ee0d890632a2af63f3cc',
 'uc-deco:9e1665d22b43bbdee0b50555782c6ec4012cd3eadcd61924689b79d0a728fd9b',
 'uc-deco:a2ab1a26d367267cba0969f437130e3373a264d50231373fff69e5d783163eb5',
 'uc-deco:a4bec3c3b65c2afd3f65a43521d26aaea3bb3c430f224463d7f577ea9330501c',
 'uc-deco:a4e97527c5ba63057d6411e5df01f82d2942fb72f50fa4a4e191643380f68637',
 'uc-deco:a667d2dd789978dc81b078527cca9536df94f5d5a3acd4cd56e43d4b37371720',
 'uc-deco:abe0012e32aba41e84d05a50f42c5ce97144db46a6b0613a46ad1a361a25a668',
 'uc-deco:b36f70aff1d37df142acbeee542cd7ea75a63635facd5404f6b71a75aad559c3',
 'uc-deco:b5d5a7deb9ecbbffac838cdfebcdbb9dda82ee43ab558c63ee77522790cb01bb',
 'uc-deco:c1a961503f798d13afbbfac294a5d5505dc8e03a02cf7885d92dbf07a0b8132a',
 'uc-deco:c58b240b47d58cd06a614b19790e6bb05d20a53dd59b8ad36bcf12ec33974c6f',
 'uc-deco:c646dfef051ee0ffa572a6658b6e1105f0748ddd963b396e5c449802483915a8',
 'uc-deco:cf2899ebc15feedc13630f7b69743c704d3ebebdaa4cbc765cf9a2c452fae5a0',
 'uc-deco:cf439e64071e7c7055ec1b7fff0d5e2ba3ad7a4a84a443d29afc9a46d1107733',
 'uc-deco:d02e82acae15086d318a93e89412d6dd5f930811259fcf2e126b468f257e55ed',
 'uc-deco:d2ae0a4fc5aa426b9f1a1bf2d699a54397b61be33d52753c07cce3894f4348b8',
 'uc-deco:d2d884ba235965eb92cc61f4bda5ba1891bd269ef75e60e5aa97bef65cde30ef',
 'uc-deco:d4a966234903204d257cfbdc27e5197d7a49e56ae1b266512b81a1c3cb2c8380',
 'uc-deco:d537802812c0cdc7a314f9f464ca357360afc322328bb5034e0a037044de1f1f',
 'uc-deco:d6a68a9d07e97e7d97d0027d305cdf050892f751e289582949e8c4cc7c5f21fe',
 'uc-deco:d72bbe72598b1ff2b03771eaebecacf3b9eb035739791d8c80f705456a0d0a3a',
 'uc-deco:e10a4004ea95fc6c04cebd5881f3a960d04083433eca2984c11a05c630519bd6',
 'uc-deco:e4bd59e746c450ca1ebe8e9cdd5b3d35c6ea42e4f5410e6a5095dc1d528f62cf',
 'uc-deco:e58c5eae8a54a86e51c3bb3282c694af8bda893c42efe510012c216d246492b9',
 'uc-deco:e788acf1cf0acc6aadaf2c01442e96d4356eed0df097be9a1ff2ce61c8987b7f',
 'uc-deco:eef898eb9ed133621f63c5159b987215b1005caf45db81153e5f7dd8d68c6b97',
 'uc-deco:ef93899dddad349fd64e72f754dfaab5f1bea242b8a3fdd5e144e8ade9676247',
 'uc-deco:f15e34c8cab1621dd2d89c2813d449da4e34a714b752a2ed36c0eb81ecc0c00d',
 'uc-deco:f58ca5b6d1d8893f493f2c75d4578e2a98abbdf132252aafef86331125183188',
 'uc-deco:f7f8284297d48867b055d8355bcdac21554a9236a87e2c50375ff71b941bfab3',
 'uc-deco:f8e4239a7f533848b7bba846148bd6447cc70bb98542eda1dfd91161da03c9b0',
 'uc-deco:fc4c4f4ed5ebb451946cf0ff51513157c951ea1dc548417036112f8fd2b78ec9',
 'uc-deco:fd1cf3b22108ea95b2fb2e4743a04db4291ceb6e5db2d96191842541e46759d8',
]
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
  choose('Avatar Decoration')
  # Separate diagnostic assertions: inventory expansion must not weaken legacy-only authorisation.
  decoration_count=p.locator('.uc-deco-count').inner_text()
  decoration_filter=p.locator('.uc-deco-filter').inner_text()
  decoration_save_visible=p.locator('.uc-deco-save').is_visible()
  print('DECORATION INVENTORY',device,repr(decoration_count),'saved filter present', 'Saved decorations' in decoration_filter,'save visible',decoration_save_visible,flush=True)
  assert decoration_count=='168 decorations',decoration_count
  assert p.evaluate('UCDefinitiveDecoration.legacy.length')==82
  legacy_json=p.evaluate('JSON.stringify(UCDefinitiveDecoration.legacy)')
  assert hashlib.sha256(legacy_json.encode('utf-8')).hexdigest()==EXPECTED_LEGACY_SHA256
  assert sorted(p.evaluate('UCDefinitiveDecoration.verified.map(r=>r.key)'))==EXPECTED_VERIFIED_KEYS
  assert sorted(p.evaluate('UCVerifiedDecorations.records.map(r=>r.key)'))==EXPECTED_VERIFIED_KEYS
  assert 'Saved decorations' not in decoration_filter
  assert not decoration_save_visible
  # Expanded art is preview-only for this legacy account; existing save path must not equip it.
  frame_before=p.evaluate('UC.self.profile.appearance.frame')
  writes_before=p.evaluate('profileFixtureCalls.length')
  p.get_by_label('Search decorations or collections').fill('Blueberry Jam')
  p.locator('[data-deco-name="Blueberry Jam"]').click()
  p.wait_for_function("document.querySelector('.uc-deco-status')?.dataset.state==='ready'")
  assert 'Preview only' in p.locator('.uc-deco-status').inner_text()
  assert p.locator('.ucDefApply').is_disabled()
  assert p.evaluate('UC.self.profile.appearance.frame')==frame_before
  assert p.evaluate('profileFixtureCalls.length')==writes_before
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
  results.append({'viewport':device,'primary_tabs':True,'completionist_panels_preserved':True,'legacy_bio':True,'verified_server_badge':True,'actual_owned_titles_fixture':True,'legacy_decoration_catalogue':82,'verified_decoration_catalogue':86,'total_decoration_catalogue':168,'appearance_only_changes':True,'pin_retained_in_activity_only':True,'legacy_only_editor':True,'page_errors':err,'production_requests_made':False});c.close()
 b.close()
(OUT/'profile-main-results.json').write_text(json.dumps(results,indent=2));print(json.dumps(results));s.shutdown()
