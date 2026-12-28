"""Synthetic silence only. Actual browsers verify WAV guard and compressed audio opt-in."""
import base64, functools, hashlib, http.server, io, json, os, pathlib, struct, threading, wave, zipfile
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[3];ENGINE=os.environ.get('UC_ENGINE','chromium');OUT=pathlib.Path(os.environ.get('UC_AUDIO_SAFETY_SHOTS',f'/tmp/uc-recall-audio-safety-{ENGINE}'));OUT.mkdir(parents=True,exist_ok=True);KEY='uc-master-recall-v1'
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(ROOT)));threading.Thread(target=server.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{server.server_port}/master/recall/index.html'
def make_wav():
 buf=io.BytesIO()
 with wave.open(buf,'wb') as sound:sound.setnchannels(1);sound.setsampwidth(1);sound.setframerate(8000);sound.writeframes(bytes([128])*800)
 return buf.getvalue()
# Checked-in, checksum-verified synthetic silence keeps CI independent of
# the availability of an ffmpeg/libmp3lame executable on a browser runner.
def fixture(name,digest):
 data=(pathlib.Path(__file__).parent/'audio-fixtures'/name).read_bytes()
 assert hashlib.sha256(data).hexdigest()==digest,name
 return data
WAV=make_wav();BAD=bytearray(WAV);struct.pack_into('<I',BAD,24,0xffffffff);BAD=bytes(BAD)
MP3=fixture('silence-short.mp3','a4cc208bb6a217fcf3e0e3155a2687bfcfb1fe4e8e3a11283918fd2cbbd04e5d')
LONG_MP3=fixture('silence-long.mp3','2da4a555b2a0e7a6b39802285addc13af5f9bf5c90030c28b4a38d4eedcf784e')
assert len(LONG_MP3)<450000
uri=lambda data,mime:'data:'+mime+';base64,'+base64.b64encode(data).decode()
BAD_URI=uri(BAD,'audio/wav')
def zip_snapshot(snapshot):
 data=json.loads(json.dumps(snapshot));files={};ext={'audio/wav':'wav','audio/mpeg':'mp3','image/png':'png'}
 for card in data['cards']:
  for side in ['mediaFront','mediaBack']:
   if card[side] is None:continue
   prefix,encoded=card[side].split(';base64,',1);mime=prefix[5:];content=base64.b64decode(encoded);path='media/'+hashlib.sha256(content).hexdigest()+'.'+ext[mime];files[path]=content;card[side]={'path':path,'mime':mime}
 result=io.BytesIO()
 with zipfile.ZipFile(result,'w',compression=zipfile.ZIP_STORED) as z:
  for name,content in files.items():z.writestr(name,content)
  z.writestr('manifest.json',json.dumps({'format':'uc-recall-media-zip-v1','collection':data},separators=(',',':')))
 return result.getvalue()
def raw(p):return p.evaluate(f'localStorage.getItem("{KEY}")')
def saved(p):return json.loads(raw(p))
def boot(p):p.goto(base);p.locator('.review-summary').wait_for();p.evaluate('document.fonts.ready')
def upload(p,data,mime,ext):p.locator('#front-file').set_input_files({'name':'test.'+ext,'mimeType':mime,'buffer':data})
def monitor(ctx):ctx.add_init_script(script=f"""(()=>{{window.__badAudio=0;window.__compressedAudio=0;const bad={json.dumps(BAD_URI)};const set=Element.prototype.setAttribute;Element.prototype.setAttribute=function(k,v){{if(this.tagName==='AUDIO'&&String(k).toLowerCase()==='src'){{if(v===bad)window.__badAudio++;if(String(v).startsWith('data:audio/mpeg'))window.__compressedAudio++;}}return set.call(this,k,v)}};}})();""")
def shot(p,name,w):assert p.evaluate('document.documentElement.scrollWidth')<=w+1;p.screenshot(path=str(OUT/name))
with sync_playwright() as pw:
 launch={'headless':True}
 if ENGINE=='chromium':
  launch['args']=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']
  if os.environ.get('UC_CHROMIUM'):launch['executable_path']=os.environ['UC_CHROMIUM']
 browser=getattr(pw,ENGINE).launch(**launch)
 for name,w,h in [('desktop',1440,900),('mobile',390,844)]:
  ctx=browser.new_context(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=name=='mobile',is_mobile=name=='mobile',accept_downloads=True);monitor(ctx);p=ctx.new_page();errors=[];external=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('request',lambda r:external.append(r.url) if not r.url.startswith(('http://127.0.0.1:','data:','blob:')) else None);boot(p);before_count=len(saved(p)['cards']);p.get_by_role('button',name='Craft cards').click();p.locator('#deck-name').fill('Audio safety fixture');p.get_by_role('button',name='Create deck').click();p.locator('#front').fill('Valid WAV');p.locator('#back').fill('Synthetic silence');upload(p,WAV,'audio/wav','wav');p.locator('.editor-preview audio').wait_for();duration=p.locator('.editor-preview audio').evaluate("a=>new Promise((resolve,reject)=>{let t=setTimeout(()=>reject(Error('audio decode timeout')),3000);a.onloadedmetadata=()=>{clearTimeout(t);resolve(a.duration)};a.onerror=()=>{clearTimeout(t);reject(Error('audio decode error'))};a.load()})");assert .09<duration<.11
  before=raw(p);valid_src=p.locator('.editor-preview audio').get_attribute('src');upload(p,BAD,'audio/wav','wav');p.get_by_role('status').get_by_text('WAV sample rate must be 8–48 kHz',exact=False).wait_for();assert raw(p)==before;assert p.locator('.editor-preview audio').get_attribute('src')==valid_src;assert p.evaluate('window.__badAudio')==0;p.locator('#card-form button[type=submit]').click()
  p.locator('#front').fill('Compressed sample');p.locator('#back').fill('Synthetic short silence');upload(p,MP3,'audio/mpeg','mp3');gate=p.locator('.editor-preview .audio-gate');gate.wait_for();assert gate.locator('audio').count()==0;assert p.evaluate('window.__compressedAudio')==0;gate.scroll_into_view_if_needed();shot(p,f'{name}-compressed-opt-in.png',w);gate.get_by_role('button',name='Load audio').click();gate.locator('audio').wait_for();assert p.evaluate('window.__compressedAudio')==1
  p.wait_for_function("()=>{const a=document.querySelector('.editor-preview audio');return a&&(a.readyState>=1||a.error)}");assert p.locator('.editor-preview audio').evaluate('a=>!a.error&&a.duration>0&&a.duration<2');p.locator('#card-form button[type=submit]').click()
  p.locator('#front').fill('Long compressed sample');p.locator('#back').fill('Synthetic long silence');upload(p,LONG_MP3,'audio/mpeg','mp3');gate=p.locator('.editor-preview .audio-gate');gate.wait_for();assert gate.locator('audio').count()==0;gate.get_by_role('button',name='Load audio').click();gate.get_by_text('Audio exceeds the 60-second playback limit',exact=False).wait_for();assert gate.locator('audio').count()==0;gate.scroll_into_view_if_needed();shot(p,f'{name}-duration-refused.png',w);p.locator('#card-form button[type=submit]').click();assert len(saved(p)['cards'])==before_count+3
  p.get_by_role('button',name='Decks',exact=True).click();p.get_by_role('button',name='Audio safety fixture',exact=False).click();rows=p.locator('.cards-list details');assert p.locator('.cards-list audio').count()==0;before_loads=p.evaluate('window.__compressedAudio');rows.nth(1).locator('summary').click();rows.nth(1).locator('.audio-gate').wait_for();assert p.locator('.cards-list audio').count()==0;assert p.evaluate('window.__compressedAudio')==before_loads
  p.get_by_role('button',name='Records',exact=True).click();before=raw(p);snap=saved(p);next(c for c in snap['cards'] if c['front']=='Valid WAV')['mediaFront']=BAD_URI;payload=json.dumps(snap,separators=(',',':'));p.locator('#import-backup').set_input_files({'name':'bad.json','mimeType':'application/json','buffer':payload.encode()});p.get_by_role('status').get_by_text('Import rejected: WAV sample rate',exact=False).wait_for();assert raw(p)==before
  p.locator('#import-zip').set_input_files({'name':'bad.zip','mimeType':'application/zip','buffer':zip_snapshot(snap)});p.get_by_role('status').get_by_text('Import rejected: WAV sample rate',exact=False).wait_for();assert raw(p)==before;assert p.evaluate('window.__badAudio')==0
  p.evaluate('(x)=>localStorage.setItem("'+KEY+'",x)',payload);p.reload();p.get_by_role('status').get_by_text('Existing data could not be read: WAV sample rate',exact=False).wait_for();assert raw(p)==payload;p.get_by_role('button',name='Records',exact=True).click();with_download=p.get_by_role('button',name='Download original unreadable records unchanged')
  with p.expect_download() as job:with_download.click()
  assert pathlib.Path(job.value.path()).read_text()==payload;assert p.evaluate('window.__badAudio')==0;assert not errors,errors;assert not external,external
  if name=='mobile':p.set_viewport_size({'width':320,'height':700});assert p.evaluate('document.documentElement.scrollWidth')<=321
  print('PASS',ENGINE,name,'valid PCM decoded; invalid WAV rejected pre-src upload/JSON/ZIP; MP3 opt-in and actual metadata duration cutoff; exact raw recovery; no errors/external requests');ctx.close()
 browser.close()
server.shutdown()
