"""Local actual browser regression for pre-decode Recall image safety.
Synthetic PNG dimension bomb is encoded by streaming row input into zlib; no
pixel raster is materialized or decoded. Instrument image source assignment
before app startup to verify oversized bytes never reach a DOM image.
"""
import base64, functools, hashlib, http.server, io, json, os, pathlib, struct, threading, zipfile, zlib
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[3];ENGINE=os.environ.get('UC_ENGINE','chromium');OUT=pathlib.Path(os.environ.get('UC_IMAGE_SAFETY_SHOTS',f'/tmp/uc-recall-image-safety-{ENGINE}'));OUT.mkdir(parents=True,exist_ok=True);FIXTURES=json.loads((ROOT/'master/recall/tests/image-fixtures.json').read_text());KEY='uc-master-recall-v1'
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(ROOT)));threading.Thread(target=server.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{server.server_port}/master/recall/index.html'
def chunk(kind,data):return struct.pack('>I',len(data))+kind+data+struct.pack('>I',zlib.crc32(kind+data)&0xffffffff)
def oversized_png(w=12000,h=12000):
 compressor=zlib.compressobj(9);row=b'\x00'*(w+1);out=bytearray()
 for _ in range(h):out.extend(compressor.compress(row))
 out.extend(compressor.flush());return b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',w,h,8,0,0,0,0))+chunk(b'IDAT',bytes(out))+chunk(b'IEND',b'')
OVERSIZED=oversized_png();assert 100_000<len(OVERSIZED)<450_000,len(OVERSIZED);BAD_URI='data:image/png;base64,'+base64.b64encode(OVERSIZED).decode()
MIME_EXT={'image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/gif':'gif','audio/mpeg':'mp3','audio/ogg':'ogg','audio/wav':'wav','audio/x-wav':'wav','audio/mp4':'m4a','audio/webm':'webm','audio/aac':'aac'}
def zip_snapshot(snapshot):
 # A valid standard stored Recall archive with correct CRC and SHA-256, but
 # deliberately unsafe image dimensions inside. Validation must reject pixels,
 # not simply reject an invalid archive. No media file is opened by a decoder.
 data=json.loads(json.dumps(snapshot));files={}
 for c in data['cards']:
  for side in ['mediaFront','mediaBack']:
   if c[side] is None:continue
   prefix,encoded=c[side].split(';base64,',1);mime=prefix[5:];content=base64.b64decode(encoded);path='media/'+hashlib.sha256(content).hexdigest()+'.'+MIME_EXT[mime];files[path]=content;c[side]={'path':path,'mime':mime}
 result=io.BytesIO()
 with zipfile.ZipFile(result,'w',compression=zipfile.ZIP_STORED) as z:
  for name,content in files.items():z.writestr(name,content)
  z.writestr('manifest.json',json.dumps({'format':'uc-recall-media-zip-v1','collection':data},separators=(',',':')))
 return result.getvalue()

def raw(p):return p.evaluate(f'localStorage.getItem("{KEY}")')
def state(p):return json.loads(raw(p))
def boot(p):p.goto(base);p.locator('.review-summary').wait_for();p.evaluate('document.fonts.ready')
def shot(p,name,w):assert p.evaluate('document.documentElement.scrollWidth')<=w+1;p.screenshot(path=str(OUT/name))
def rejected(p,text):p.get_by_role('status').get_by_text(text,exact=False).wait_for();assert p.evaluate('window.__unsafeImageAssignments')==0

def inject_monitor(ctx):
 ctx.add_init_script(script="""(()=>{window.__unsafeImageAssignments=0;window.__imageAssignments=0;const count=(el,k,v)=>{if(el.tagName==='IMG'&&String(k).toLowerCase()==='src'&&typeof v==='string'&&v.startsWith('data:image/')){window.__imageAssignments++;if(v.length>100000)window.__unsafeImageAssignments++;}};const set=Element.prototype.setAttribute;Element.prototype.setAttribute=function(k,v){count(this,k,v);return set.call(this,k,v)};const src=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');if(src?.configurable&&src.set)Object.defineProperty(HTMLImageElement.prototype,'src',{...src,set(v){count(this,'src',v);return src.set.call(this,v)}})})();""")

with sync_playwright() as pw:
 launch={'headless':True}
 if ENGINE=='chromium':
  launch['args']=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']
  if os.environ.get('UC_CHROMIUM'):launch['executable_path']=os.environ['UC_CHROMIUM']
 browser=getattr(pw,ENGINE).launch(**launch)
 for name,w,h in [('desktop',1440,900),('mobile',390,844)]:
  ctx=browser.new_context(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=name=='mobile',is_mobile=name=='mobile',accept_downloads=True);inject_monitor(ctx);p=ctx.new_page();errors=[];external=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('request',lambda r:external.append(r.url) if not r.url.startswith(('http://127.0.0.1:','data:','blob:')) else None);boot(p);before_count=len(state(p)['cards']);p.get_by_role('button',name='Craft cards').click();p.locator('#deck-name').fill('Static image safety fixture');p.get_by_role('button',name='Create deck').click()
  for kind in ['png','jpeg','webp','gif']:
   f=FIXTURES[kind];data=base64.b64decode(f['base64']);p.locator('#front').fill('Ordinary '+kind);p.locator('#back').fill('Synthetic diagram');p.locator('#front-file').set_input_files({'name':'ordinary.'+MIME_EXT[f['mime']],'mimeType':f['mime'],'buffer':data});p.locator('.editor-preview img').wait_for();p.locator('.editor-preview img').evaluate("img=>img.decode?img.decode():new Promise((resolve,reject)=>{if(img.complete&&img.naturalWidth>0)resolve();else{img.onload=resolve;img.onerror=reject}})");assert p.locator('.editor-preview img').evaluate('img=>img.naturalWidth')==16;assert p.locator('.editor-preview img').evaluate('img=>img.naturalHeight')==12;p.locator('#card-form button[type=submit]').click()
  assert len(state(p)['cards'])==before_count+4
  # Valid existing draft remains intact when malicious replacement is rejected.
  f=FIXTURES['png'];p.locator('#front').fill('Safe draft retained');p.locator('#back').fill('Answer');p.locator('#front-file').set_input_files({'name':'safe.png','mimeType':'image/png','buffer':base64.b64decode(f['base64'])});p.locator('.editor-preview img').wait_for();valid_src=p.locator('.editor-preview img').get_attribute('src');before=raw(p)
  p.locator('#front-file').set_input_files({'name':'oversized.png','mimeType':'image/png','buffer':OVERSIZED});rejected(p,'Image exceeds 4 megapixels');assert raw(p)==before;assert p.locator('.editor-preview img').get_attribute('src')==valid_src;shot(p,f'{name}-oversized-rejected.png',w)
  for kind in ['png-animated','webp-animated','gif-animated']:
   f=FIXTURES[kind];p.locator('#front-file').set_input_files({'name':kind+'.'+MIME_EXT[f['mime']],'mimeType':f['mime'],'buffer':base64.b64decode(f['base64'])});rejected(p,'Animated images are not supported');assert raw(p)==before;assert p.locator('.editor-preview img').get_attribute('src')==valid_src
  f=FIXTURES['png-iccp'];p.locator('#front-file').set_input_files({'name':'compressed-profile.png','mimeType':'image/png','buffer':base64.b64decode(f['base64'])});rejected(p,'PNG contains compressed metadata');assert p.locator('.editor-preview img').get_attribute('src')==valid_src;assert raw(p)==before
  p.locator('#card-form button[type=submit]').click();assert len(state(p)['cards'])==before_count+5;assert next(c for c in state(p)['cards'] if c['front']=='Safe draft retained')['mediaFront']==valid_src
  p.get_by_role('button',name='Decks',exact=True).click();p.get_by_role('button',name='Static image safety fixture',exact=False).click();cards=p.locator('.cards-list details');assert cards.count()==5;assert p.locator('.cards-list img').count()==0;cards.nth(0).locator('summary').click();cards.nth(0).locator('img').wait_for();assert p.locator('.cards-list img').count()==1;cards.nth(1).locator('summary').click();cards.nth(1).locator('img').wait_for();assert p.locator('.cards-list details[open]').count()==1;assert cards.nth(0).locator('img').count()==0;shot(p,f'{name}-single-preview.png',w);cards.nth(1).locator('summary').click();p.locator('.cards-list img').wait_for(state='detached')
  p.get_by_role('button',name='Records',exact=True).click();before=raw(p);snapshot=state(p);target=next(c for c in snapshot['cards'] if c['front']=='Ordinary png');target['mediaFront']=BAD_URI;payload=json.dumps(snapshot,separators=(',',':'));p.locator('#import-backup').set_input_files({'name':'oversized.json','mimeType':'application/json','buffer':payload.encode()});rejected(p,'Import rejected: Image exceeds 4 megapixels');assert raw(p)==before;assert p.get_by_role('region',name='Import preview').count()==0
  archive=zip_snapshot(snapshot);p.locator('#import-zip').set_input_files({'name':'oversized.zip','mimeType':'application/zip','buffer':archive});rejected(p,'Import rejected: Image exceeds 4 megapixels');assert raw(p)==before;assert p.get_by_role('region',name='Import preview').count()==0
  # An old snapshot containing now-unsafe media stays byte-for-byte unchanged,
  # read-only, and exportable as original raw JSON, never rendered.
  p.evaluate('(x)=>localStorage.setItem("'+KEY+'",x)',payload);p.reload();p.locator('.review-summary').wait_for();rejected(p,'Existing data could not be read: Image exceeds 4 megapixels');assert raw(p)==payload;p.get_by_role('button',name='Records',exact=True).click();with_download=p.get_by_role('button',name='Download original unreadable records unchanged')
  with p.expect_download() as job:with_download.click()
  assert pathlib.Path(job.value.path()).read_text()==payload;assert raw(p)==payload;assert p.evaluate('window.__unsafeImageAssignments')==0;assert not errors,errors;assert not external,external
  if name=='mobile':p.set_viewport_size({'width':320,'height':700});assert p.evaluate('document.documentElement.scrollWidth')<=321
  print('PASS',ENGINE,name,'valid PNG/JPEG/WebP/GIF decoded; oversized/animated/compressed metadata uploads rejected before src assignment; JSON and ZIP rejected; lazy one-card preview; exact raw recovery; no external requests/page errors');ctx.close()
 browser.close()
server.shutdown()
