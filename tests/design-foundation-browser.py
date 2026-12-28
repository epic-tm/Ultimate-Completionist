#!/usr/bin/env python3
"""Stage 1 browser proof. Starts an isolated read-only HTTP server; never calls production."""
import os, tempfile, pathlib, threading, functools, json, time, sys
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1]
OUT=pathlib.Path(os.environ.get("UC_SCREENSHOTS",str(ROOT/"docs/design-foundation/screenshots")))
OUT.mkdir(parents=True,exist_ok=True)
AXE=os.environ.get("AXE_PATH")
CHROME=os.environ.get("CHROMIUM_PATH")
ENGINE=os.environ.get("UC_BROWSER_ENGINE","chromium")
VIEW_SELECTORS={
 "menu":".df-menu","advancements":".df-adv","library":".df-library","games":".df-games","dailies":".df-dailies","profile":".df-profile","settings":".df-settings","states":"#df-view .df-panel","admin":"#df-view .df-panel","about":"#df-view .df-panel"
}
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
class PreviewServer(ThreadingHTTPServer):
 def handle_error(self,request,address):
  if isinstance(sys.exc_info()[1],(BrokenPipeError,ConnectionResetError)):return
  super().handle_error(request,address)
with tempfile.TemporaryDirectory() as mount:
 pathlib.Path(mount,"Ultimate-Completionist").symlink_to(ROOT,target_is_directory=True)
 http=PreviewServer(("127.0.0.1",0),functools.partial(Quiet,directory=mount))
 th=threading.Thread(target=http.serve_forever,daemon=True);th.start()
 base=f"http://127.0.0.1:{http.server_port}/Ultimate-Completionist/review/design-foundation/index.html"
 errors=[];blocked=[];bad=[];findings=[];metrics=[];screens=[]
 with sync_playwright() as pw:
  browser=pw.webkit.launch(headless=True) if ENGINE=="webkit" else pw.chromium.launch(executable_path=CHROME if CHROME else None,headless=True,args=["--no-sandbox","--disable-dev-shm-usage","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"])
  envs=[("desktop",1440,900,False),("portrait",390,844,True),("landscape",844,390,True),("narrow",320,640,True)]
  for label,w,h,touch in envs:
   context=browser.new_context(viewport={"width":w,"height":h},is_mobile=touch,has_touch=touch,device_scale_factor=1,locale="en-IE",timezone_id="Europe/Dublin",reduced_motion="reduce")
   context.add_init_script("""(() => {window.__dfWrites=[];const orig=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){window.__dfWrites.push(String(k));return orig.apply(this,arguments)}})()""")
   if AXE:context.add_init_script(path=AXE)
   def route(r):
    if r.request.url.startswith(base.split("/Ultimate-Completionist/")[0]+"/"):r.continue_()
    else:blocked.append((label,r.request.url));r.abort()
   context.route("**/*",route)
   page=context.new_page()
   page.on("pageerror",lambda e: errors.append((label,str(e))))
   page.on("response",lambda r: bad.append((label,r.status,r.url)) if r.status>=400 else None)
   requested=list(VIEW_SELECTORS) if label in ("desktop","portrait") else ["menu","advancements","library","games","dailies","profile","settings"]
   for key in requested:
    url=base if key=="menu" else f"{base}?view={key}"
    start=time.monotonic();page.goto(url,wait_until="domcontentloaded")
    page.locator(VIEW_SELECTORS[key]).first.wait_for(state="visible",timeout=12000)
    page.evaluate("document.fonts.ready")
    page.wait_for_timeout(100)
    timing=round((time.monotonic()-start)*1000)
    state=page.evaluate("""() => ({vw:innerWidth,sw:document.documentElement.scrollWidth, broken:[...document.images].filter(i=>i.complete&&!i.naturalWidth&&!i.loading.includes('lazy')).map(i=>i.src),write:window.__dfWrites,fonts:document.fonts.check('16px "DF Minecraft"')})""")
    if state["sw"]>w+1:findings.append({"viewport":label,"view":key,"type":"horizontal overflow","state":state})
    if state["broken"]:findings.append({"viewport":label,"view":key,"type":"broken images","state":state})
    if state["write"]:findings.append({"viewport":label,"view":key,"type":"unexpected storage write","state":state})
    if not state["fonts"]:findings.append({"viewport":label,"view":key,"type":"font not ready","state":state})
    metrics.append({"viewport":label,"view":key,"ready_ms":timing})
    # Screen capture actual responsive viewport. Additional full page for long layouts.
    png=OUT/f"{key}-{label}.png";page.screenshot(path=str(png),animations="disabled");screens.append(png.name)
    if label in ("desktop","portrait") and key in ("profile","dailies","library"):
     png=OUT/f"{key}-{label}-full.png";page.screenshot(path=str(png),full_page=True,animations="disabled");screens.append(png.name)
    if AXE and label in ("desktop","portrait"):
     res=page.evaluate("""async()=>await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})""")
     for v in res["violations"]:
      findings.append({"viewport":label,"view":key,"type":"axe","id":v["id"],"impact":v["impact"],"nodes":[n["target"] for n in v["nodes"]]})
   # Root shell interaction and settings: selections are ephemeral, no real data.
   page.goto(base,wait_until="domcontentloaded");page.locator(".df-menu").wait_for()
   page.locator('[data-nav="settings"]').click();page.locator(".df-settings").wait_for()
   page.locator('[data-theme-choice="gold"]').click();assert page.locator("body").get_attribute("data-theme")=="gold"
   page.locator('[data-setting="motion"]').click();assert page.locator("body").get_attribute("data-motion")=="normal"
   page.locator('[data-setting="motion"]').click();assert page.locator("body").get_attribute("data-motion")=="reduced"
   page.locator('[data-setting="sound"]').click();assert page.locator('[data-setting="sound"]').get_attribute("aria-pressed")=="true"
   page.locator('[data-setting="sound"]').click();assert page.locator('[data-setting="sound"]').get_attribute("aria-pressed")=="false"
   page.locator('[data-nav="states"]').click();page.locator('[data-test="toast"]').click();assert "Finish Line" in page.locator(".df-toast").inner_text()
   png=OUT/f"toast-{label}.png";page.screenshot(path=str(png),animations="disabled");screens.append(png.name)
   page.locator("#df-back").click();page.locator(".df-menu").wait_for()
   assert page.evaluate("window.__dfWrites.length")==0
   # Independent cross-component actual interaction proofs. These selectors are
   # public controls; no production state or private account data is read.
   page.goto(f"{base}?view=advancements",wait_until="domcontentloaded")
   page.locator(".df-adv-viewport").wait_for()
   page.locator(".df-adv-search").fill("Finish Line")
   page.locator('[data-action="find"]').click()
   assert "5 km" in page.locator(".df-adv-detail").inner_text()
   page.locator('[data-action="guide"]').click();assert page.locator(".df-adv-guide").is_visible()
   page.get_by_role("button",name="Close achievement details").click()
   vp=page.locator(".df-adv-viewport");vp.focus()
   before=page.locator(".df-adv-world").evaluate("(e)=>e.style.transform")
   page.keyboard.press("ArrowRight")
   assert page.locator(".df-adv-world").evaluate("(e)=>e.style.transform")!=before
   page.locator('[data-action="zoom-in"]').click();assert page.locator(".df-adv-zoom").inner_text()=="120%"
   page.locator('[data-action="expand"]').click();assert page.locator(".df-adv-world").evaluate("(e)=>e.classList.contains('df-adv-expanded')")
   page.locator('[data-action="expand"]').click()
   for key in ["mental","intellectual","creative","technical","practical","communication","physical","overview"]:
    tab=page.locator(f'[data-domain="{key}"]');tab.click();assert tab.get_attribute("aria-selected")=="true"
    assert page.locator(".df-adv-node").count()==(31 if key=="overview" else 15 if key=="physical" else 4)
   page.locator('[data-action="fit"]').click()
   png=OUT/f"overview-{label}.png";page.screenshot(path=str(png),animations="disabled");screens.append(png.name)
   if touch and ENGINE=="chromium":
    box=vp.bounding_box();x=box["x"]+box["width"]*.5;y=box["y"]+box["height"]*.5
    cd=context.new_cdp_session(page)
    cd.send("Input.dispatchTouchEvent",{"type":"touchStart","touchPoints":[{"x":x-22,"y":y},{"x":x+22,"y":y}]})
    before=page.locator(".df-adv-zoom").inner_text()
    cd.send("Input.dispatchTouchEvent",{"type":"touchMove","touchPoints":[{"x":x-43,"y":y},{"x":x+43,"y":y}]})
    cd.send("Input.dispatchTouchEvent",{"type":"touchEnd","touchPoints":[]})
    assert before!=page.locator(".df-adv-zoom").inner_text()
   page.wait_for_timeout(350)  # allow gesture click-suppression window to expire
   page.locator('[data-action="fit"]').click()
   page.locator('[data-node="@physical"]').click();assert page.locator('[data-domain="physical"]').get_attribute("aria-selected")=="true"
   # Dailies → specific book and Recall, preserving session checkbox state.
   page.goto(f"{base}?view=dailies",wait_until="domcontentloaded");page.locator(".df-dailies").wait_for()
   page.locator('[data-phase="day"]').click()
   page.locator("#df-daily-d1").check()
   page.locator('[data-task="d1"] .df-dailies-resume').click()
   page.get_by_test_id("df-lib-reader").wait_for()
   assert "Uniform circular motion" in page.locator(".df-library").inner_text()
   # Book practice reveal (desktop spreads and mobile pages have different lengths).
   for _ in range(4):
    if page.get_by_test_id("df-lib-practice-reveal").is_visible():break
    page.get_by_test_id("df-lib-page-next").click()
   page.get_by_test_id("df-lib-practice-reveal").click()
   assert page.get_by_test_id("df-lib-practice-answer").is_visible()
   png=OUT/f"book-reader-{label}.png";page.screenshot(path=str(png),animations="disabled");screens.append(png.name)
   page.go_back(wait_until="domcontentloaded")
   page.locator(".df-dailies").wait_for();page.locator('[data-phase="day"]').click()
   assert page.locator("#df-daily-d1").is_checked()
   page.locator('[data-task="d2"] .df-dailies-resume').click()
   page.get_by_test_id("df-lib-recall-card").wait_for()
   page.get_by_test_id("df-lib-recall-show").click()
   assert page.get_by_test_id("df-lib-recall-answer").is_visible()
   png=OUT/f"recall-answer-{label}.png";page.screenshot(path=str(png),animations="disabled");screens.append(png.name)
   page.get_by_test_id("df-lib-recall-remembered").click();assert page.get_by_test_id("df-lib-recall-result").is_visible()
   # Honest single-player practice and non-available modes.
   page.goto(f"{base}?view=games",wait_until="domcontentloaded");page.locator(".df-games").wait_for()
   page.locator('.df-games-row[data-game=memory]').click();page.locator("#df-games-play").click()
   assert page.get_by_role("button",name="Practice unavailable").is_disabled()
   page.get_by_role("button",name="Back to list").click()
   page.locator('.df-games-row[data-game=world]').click();page.locator("#df-games-play").click()
   page.get_by_role("button",name="Start practice").click()
   for i in range(3):
    page.locator(".df-games-reveal").click();page.locator(".df-games-forgot" if i==1 else ".df-games-remembered").click()
   assert page.locator(".df-games-summary").is_visible()
   png=OUT/f"games-result-{label}.png";page.screenshot(path=str(png),animations="disabled");screens.append(png.name)
   # Profile: actual clickable radar, Hall, bounded bio, non-public heatmap.
   page.goto(f"{base}?view=profile",wait_until="domcontentloaded");page.locator(".df-profile").wait_for()
   page.locator('.dfp-radar-target[data-domain=mental]').click()
   assert "Mental" in page.locator(".dfp-domain-selected").inner_text()
   page.get_by_role("tab",name="Hall of Fame").click()
   page.locator("[data-trophy=c-piano]").click();assert page.locator("[data-trophy=c-piano]").get_attribute("aria-pressed")=="true"
   png=OUT/f"hall-of-fame-{label}.png";page.screenshot(path=str(png),animations="disabled");screens.append(png.name)
   page.get_by_role("tab",name="Overview").click()
   page.get_by_role("button",name="Edit Profile",exact=True).click()
   page.locator(".dfp-editor").wait_for()
   long="Example biography.\n![External](https://example.invalid/blocked.png)\n<script>alert(1)</script>\n"+"Very long text! "*200
   page.get_by_role("textbox",name="About me biography").fill(long)
   assert page.locator(".dfp-editor script").count()==0
   assert page.locator('.dfp-editor img[src*=example]').count()==0
   page.get_by_role("button",name="Apply preview").click();page.locator(".dfp-editor").wait_for(state="detached")
   compact=page.locator(".dfp-bio-content").evaluate("(e)=>({height:e.clientHeight,chars:e.innerText.length})")
   assert compact["height"]<=160 and compact["chars"]<=265
   page.get_by_role("button",name="Expand bio").click()
   expanded=page.locator(".dfp-bio-content").evaluate("(e)=>({height:e.clientHeight,scroll:e.scrollHeight,chars:e.innerText.length})")
   assert expanded["chars"]>2000 and expanded["scroll"]>expanded["height"]
   page.get_by_role("button",name="Collapse",exact=True).click()
   page.get_by_role("button",name="Preview public").click()
   assert page.locator(".dfp-heat-panel").count()==0
   page.get_by_role("button",name="Owner preview").click()
   assert page.locator(".dfp-heat-panel").count()==1
   assert page.evaluate("window.__dfWrites.length")==0
   context.close()
  browser.close()
 result={"screenshots":screens,"metrics":metrics,"javascript_errors":errors,"blocked_external_requests":blocked,"http_errors":bad,"findings":findings,"axe_executed":bool(AXE),"browser":ENGINE}
 (OUT.parent/f"browser-results-{ENGINE}.json").write_text(json.dumps(result,indent=2))
 print(json.dumps({k:v if k!="metrics" and k!="screenshots" else len(v) for k,v in result.items()},indent=2))
 http.shutdown()
 if errors or blocked or bad or findings:sys.exit(1)
