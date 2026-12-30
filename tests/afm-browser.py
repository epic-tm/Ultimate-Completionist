"""Profile AniList-style renderer: real browser DOM tests, synthetic content only.
Run: PLAYWRIGHT_BROWSERS_PATH=<installed> python tests/afm-browser.py --engine chromium
No production site, accounts, or actual third-party images/videos are contacted.
"""
import argparse,json,threading,os
from pathlib import Path
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
PARSER=(ROOT/'uc-afm.js').read_bytes()
ap=argparse.ArgumentParser();ap.add_argument('--engine',choices=['chromium','webkit'],default='chromium');ap.add_argument('--screenshots',default='/tmp/uc-afm-browser');a=ap.parse_args()
out=Path(a.screenshots);out.mkdir(parents=True,exist_ok=True)
class H(BaseHTTPRequestHandler):
 def do_GET(self):
  if self.path=='/uc-afm.js':
   self.send_response(200);self.send_header('Content-Type','application/javascript');self.end_headers();self.wfile.write(PARSER)
  else:
   self.send_response(200);self.send_header('Content-Type','text/html');self.end_headers();self.wfile.write(b'''<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{background:#000;color:#ddd;font:16px sans-serif}#out{width:min(100%,560px)}.ucAFMImage{max-width:100%;height:auto}.ucAFMVideo{display:block}.ucAFMVideo iframe,.ucAFMVideo video{max-width:100%;width:100%;aspect-ratio:16/9}a{color:#8ac8ff}</style><main id="out"></main><script src="/uc-afm.js"></script>''')
 def log_message(self,*a):pass
s=ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=s.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{s.server_port}/'
results=[]
with sync_playwright() as pw:
 kw={}
 if a.engine=='chromium':
  if os.environ.get('CHROMIUM_PATH'):kw['executable_path']=os.environ['CHROMIUM_PATH']
  kw['args']=['--no-sandbox','--disable-dev-shm-usage','--mute-audio']
 browser=getattr(pw,a.engine).launch(**kw)
 for device,w,h in [('phone',390,844),('desktop',1440,900)]:
  c=browser.new_context(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=w<500,is_mobile=w<500,reduced_motion='reduce')
  p=c.new_page();errors=[];external=[];p.on('pageerror',lambda e:errors.append(str(e)))
  def route(r):
   if r.request.url.startswith(base):r.continue_()
   else:
    external.append(r.request.url)
    if r.request.url.startswith('https://fixture.invalid/') and r.request.url.split('?')[0].endswith('.svg'):
     r.fulfill(body='<svg xmlns="http://www.w3.org/2000/svg" width="160" height="120"><rect width="160" height="120" fill="#b9c9de"/><circle cx="80" cy="60" r="32" fill="#bb6380"/></svg>',content_type='image/svg+xml')
    else:r.abort()
  c.route('**/*',route);p.goto(base);p.wait_for_function('!!window.ucAFM')
  def render(raw,mode='afm'):
   p.evaluate('''([raw,mode])=>{const out=document.querySelector('#out');out.replaceChildren();let options={emojiText:(node,s)=>{for(const t of s.split(/(:star:)/g)){if(t===':star:'){const span=document.createElement('span');span.className='fakeEmoji';span.textContent='★';node.append(span)}else node.append(t)}}};if(mode!==null)options.mode=mode;ucAFM.render(out,raw,options)}''',[raw,mode]);return p.locator('#out>.ucAFM')
  assert p.evaluate('''()=>{let m=ucAFM.marker;return ucAFM.decode('').mode==='afm'&&ucAFM.decode('legacy').mode==='legacy'&&ucAFM.decode(m+'hello').source==='hello'&&ucAFM.encode('hello','afm')===m+'hello'&&ucAFM.encode('  legacy  ','legacy')==='  legacy  '&&ucAFM.maxSourceLength('afm')===2000-m.length&&(()=>{try{ucAFM.encode('x'.repeat(2001),'afm');return false}catch{return true}})()&&!window.marked}''')
  r=render(':: __Original underline__\n  preserved  ',None);assert r.locator('u').inner_text()=='Original underline';assert r.locator('.ucAFMAlign').evaluate('(e)=>getComputedStyle(e).textAlign')=='center';assert 'preserved' in r.inner_text()
  assert render('<!--uc-afm:v1-->\nhello',None).get_attribute('data-afm-mode')=='afm'
  assert p.evaluate("()=>ucAFM.maxSourceLength('afm',4000)===4000-ucAFM.marker.length&&ucAFM.encode('x'.repeat(3983),'afm',4000).length===4000&&(()=>{try{ucAFM.encode('x'.repeat(3984),'afm',4000);return false}catch{return true}})()")
  p.evaluate('''()=>{const out=document.querySelector('#out');out.replaceChildren();const source='a'.repeat(3973)+' **bold**';ucAFM.render(out,ucAFM.encode(source,'afm',4000),{limit:4000})}''');assert p.locator('#out strong').inner_text()=='bold'
  # The explicit raw editor mode is used even if a literal marker is present.
  assert render('<!--uc-afm:v1-->\ntext','legacy').get_attribute('data-afm-mode')=='legacy'
  r=render('Hello\nworld\n\n__bold__ and *italic* _italic two_ and ~~strike~~ _**nested**_')
  assert r.locator('br').count()>=1 and r.locator('strong').count()==2
  assert r.locator('em strong').inner_text()=='nested' and r.locator('del').inner_text()=='strike'
  r=render('~~~First line\nSecond line~~~\n+++Other text+++\n<center>**Centered bold**</center>\n<p align="right">right</p>')
  assert r.locator('.ucAFMAlign').count()==4
  assert r.locator('.ucAFMAlign').nth(0).locator('br').count()==1
  assert r.locator('.ucAFMAlign').nth(2).locator('strong').inner_text()=='Centered bold'
  assert r.locator('.ucAFMAlign').nth(3).evaluate('(el)=>el.style.textAlign')=='right'
  r=render('img47%(https://fixture.invalid/a.svg) img47%(https://fixture.invalid/b.svg)\n\n[ img90(https://fixture.invalid/c.svg) ](https://example.com/)\n![Image](http://fixture.invalid/d.svg)\n[![Linked](https://fixture.invalid/e.svg)](https://example.org/)')
  assert r.locator('img').count()==5
  assert r.locator('img').evaluate_all('(imgs)=>imgs.map(i=>i.style.width)')==['47%','47%','90px','220px','220px']
  assert r.locator('a img').count()==2 and r.locator('a').first.get_attribute('rel')=='noopener noreferrer nofollow'
  assert r.locator('img').nth(3).get_attribute('src').startswith('https://')
  assert r.locator('img').first.get_attribute('referrerpolicy')=='no-referrer'
  p.wait_for_function("document.querySelector('.ucAFMImage')?.naturalWidth>0")
  # Image rows fit their container, unlike unsized/display:block-only behavior.
  pair=r.locator('img').evaluate_all('(imgs)=>imgs.slice(0,2).map(i=>({top:i.getBoundingClientRect().top,width:i.getBoundingClientRect().width}))')
  assert abs(pair[0]['top']-pair[1]['top'])<2,pair
  p.screenshot(path=str(out/f'{device}-image-widths.png'))
  r=render('# One\n## Two\n### Three\n#### Four\n##### Five\n\nSetext\n==\n\n---\n\n> quote\n>> nested quote\n\n+ list\n  + nested list\n\n6. six\n7. seven\n\n`img(https://fixture.invalid/not-requested.svg) :star:`\n\n```\n**not bold**\n```\n\n:star:')
  assert all(r.locator('h'+str(i)).count()>0 for i in range(1,6))
  assert r.locator('hr').count()==1 and r.locator('blockquote blockquote').count()==1 and r.locator('ul ul').count()==1
  assert r.locator('ol').get_attribute('start')=='6'
  assert r.locator('code').count()==2 and r.locator('code').first.inner_text().endswith(':star:')
  assert r.locator('img').count()==0 and r.locator('code strong').count()==0 and r.locator('.fakeEmoji').count()==1
  # AniList specifically allows two-space nesting even under numbered parents.
  r=render('1. First\n  + Nested\n  + Another\n2. Last')
  assert r.locator(':scope > ol').count()==1 and r.locator('ol > li > ul > li').count()==2
  r=render('* hello\n  1. world\n    + hello\n    + world\n  2. hello\n* world')
  assert r.locator('ul > li > ol > li > ul > li').count()==2
  r=render('```\n1. not a list\n  + literal two spaces\n```\n\n12. Parent\n  1. Nested\n    + Deep\n13. Last')
  assert r.locator('pre code').inner_text()=='1. not a list\n  + literal two spaces\n'
  assert r.locator('ol > li > ol > li > ul > li').inner_text()=='Deep'
  r=render('~!outer ~!inner!~ text!~\n+++~!center spoiler!~+++')
  assert r.locator('details').count()==2 and not r.locator('details').first.locator('.ucAFMSpoilerBody').inner_text()
  r.locator('summary').first.click();p.wait_for_function("document.querySelector('.ucAFMSpoilerBody')?.textContent.includes('outer')")
  assert r.locator('details details').count()==1
  r.locator('details details summary').click();p.wait_for_function("document.querySelector('details details .ucAFMSpoilerBody')?.textContent==='inner'")
  r=render('youtube(D0q0QeQbw9U)\nwebm(https://fixture.invalid/video.webm)\nyoutube(https://evil.invalid/watch?v=D0q0QeQbw9U)')
  p.wait_for_timeout(200)
  assert r.locator('button.ucAFMMediaLoad').count()==2 and r.locator('iframe,video').count()==0
  assert not any('youtube' in u or 'video.webm' in u for u in external)
  r.locator('button').first.click();iframe=r.locator('iframe');assert iframe.get_attribute('src')=='https://www.youtube-nocookie.com/embed/D0q0QeQbw9U'
  r.locator('button').first.click();video=r.locator('video');assert video.get_attribute('src')=='https://fixture.invalid/video.webm'
  assert video.evaluate('(e)=>!e.autoplay&&e.muted&&e.controls')
  r=render('<script>window.pwned=1</script><img src="https://fixture.invalid/ok.svg" onerror="window.pwned=2" style="position:fixed">\n[bad](javascript:window.pwned=3)\n<iframe src="https://evil.invalid/"></iframe>\n<svg onload="window.pwned=4"></svg>\n<a href="data:text/html,test">no</a>\n<img src="data:image/svg+xml,bad">\n<a>colour</a>\n<div align="right" onclick="window.pwned=5">safe</div>')
  assert r.locator('script,style,svg,iframe,object,form,input').count()==0
  assert r.locator('[onclick],[onload],[onerror]').count()==0
  assert r.locator('a[href^="javascript:"],a[href^="data:"],img[src^="data:"]').count()==0
  assert r.locator('.ucAFMColorText').inner_text()=='colour' and not p.evaluate('window.pwned')
  assert not any('evil.invalid' in u for u in external)
  assert not errors,errors
  results.append({'device':device,'formatting_examples':True,'legacy_compatibility':True,'image_size_link_alignment':True,'nested_spoilers':True,'controlled_media':True,'security_allowlist':True,'page_errors':errors,'external_network_requests_intercepted':len(external)})
  c.close()
 browser.close()
s.shutdown();(out/'afm-results.json').write_text(json.dumps(results,indent=2));print(json.dumps(results))
