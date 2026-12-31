"""Loopback-only real site, per-ID art interaction regression; no production data.
Run with CHROMIUM_PATH or Playwright browser. Synthetic member/public profiles only.
"""
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from tempfile import TemporaryDirectory
import argparse,functools,json,os,re
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
M=json.loads((ROOT/'assets/achievement-icons/manifest.json').read_text())
C=json.loads((ROOT/'catalogue-v2.json').read_text())
by={n['id']:n for n in C['achievements']}
mapped={n['id']:n for n in M['entries']}
roots={n['domain']:n for n in M['roots'] if n['skill'] is None}
assert len(mapped)==10 and len(roots)==7 and 'overview' not in roots
parser=argparse.ArgumentParser()
parser.add_argument('--engine',choices=['chromium','webkit'],default='chromium')
parser.add_argument('--screenshots',type=Path,required=True)
args=parser.parse_args();out=args.screenshots.resolve();out.mkdir(parents=True,exist_ok=True)
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass

def check_image(loc,id,size=None):
    item=mapped[id]
    result=loc.evaluate('async e=>{await e.decode();return {w:e.naturalWidth,h:e.naturalHeight,render:getComputedStyle(e).imageRendering,src:e.getAttribute("src"),ow:e.offsetWidth,oh:e.offsetHeight}}')
    assert result['w']==result['h']==16 and result['render']=='pixelated',(id,result)
    assert result['src']=='assets/achievement-icons/'+item['file']+'?v='+item['sha256'][:16],(id,result)
    if size:assert result['ow']==result['oh']==size,(id,result)

def check_root(loc,domain,visible=True):
    item=roots[domain]; loc.wait_for(state='attached')
    result=loc.evaluate('async e=>{await e.decode();return {w:e.naturalWidth,h:e.naturalHeight,render:getComputedStyle(e).imageRendering,src:e.getAttribute("src"),ow:e.offsetWidth,oh:e.offsetHeight}}')
    assert result['w']==result['h']==16 and result['render']=='pixelated',(domain,result)
    assert result['src']=='assets/achievement-icons/'+item['file']+'?v='+item['sha256'][:16],(domain,result)
    if visible:assert result['ow']==result['oh'] and result['ow']>=16
def fallback(loc):
    assert not loc.locator('.ucAchievementSprite').count()
    assert loc.locator('svg,.ucItemSprite').count()>0,'Fallback art must not be blank'

def choose(f,id):
    if not f.locator('#viewOptions').evaluate('e=>e.open'):f.locator('#viewToggle').click()
    f.locator('#'+id).click()

with TemporaryDirectory() as mount:
    (Path(mount)/'Ultimate-Completionist').symlink_to(ROOT,target_is_directory=True)
    server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=mount))
    Thread(target=server.serve_forever,daemon=True).start()
    base=f'http://127.0.0.1:{server.server_port}/Ultimate-Completionist/'
    try:
      with sync_playwright() as pw:
        launch={'headless':True}
        if args.engine=='chromium':
            launch['args']=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']
            if os.getenv('CHROMIUM_PATH'):launch['executable_path']=os.environ['CHROMIUM_PATH']
        browser=getattr(pw,args.engine).launch(**launch)
        for device,w,h,dpr in [('desktop',1440,900,1),('phone',390,844,3)]:
            # Browser contexts are synthetic, local and never connected to production.
            ctx=browser.new_context(viewport={'width':w,'height':h},device_scale_factor=dpr,is_mobile=w<500,has_touch=w<500,reduced_motion='reduce')
            errors=[];blocked=[];bad=[];writes=[]
            def route(r):
                if r.request.method!='GET':writes.append(r.request.url);r.abort()
                elif r.request.url.startswith(base) or r.request.url.startswith(('data:','blob:')):r.continue_()
                else:blocked.append(r.request.url.split('?')[0]);r.abort()
            ctx.route('**/*',route);page=ctx.new_page()
            page.on('pageerror',lambda e: errors.append(str(e)))
            page.on('response',lambda r:bad.append(r.url) if r.status>=400 else None)
            page.goto(base+'index.html',wait_until='domcontentloaded');page.wait_for_function("typeof window.openChart==='function'&&!!window.UC&&!!window.questStore");page.locator('a[href^="achievements-v2.html"]').click()
            page.locator('#chart[aria-hidden="false"]').wait_for()
            f=page.frame_locator('#chart')
            f.locator('#tab-physical').wait_for()
            # Exact seven approved tabs and shared overview domain roots, never the Overview tab or final.
            for domain in roots:
                check_root(f.locator('#tab-'+domain+' .ucAchievementRootSprite'),domain)
                check_root(f.locator('.ucBranchRoot[data-branch="@'+domain+'"] .ucAchievementRootSprite'),domain)
            assert not f.locator('#tab-overview .ucAchievementRootSprite').count()
            assert not f.locator('.node[data-id="x-final"] .ucAchievementSprite').count()
            page.screenshot(path=str(out/f'{device}-approved-domain-overview.png'))
            for domain in roots:
                f.locator('#tab-'+domain).click()
                check_root(f.locator('.ucBranchRoot[data-branch="@'+domain+'"] .ucAchievementRootSprite'),domain)
                page.screenshot(path=str(out/f'{device}-approved-domain-{domain}.png'))
            # Mappings may grow: determine coverage from manifest, never fixed catalogue count.
            guest_ids=[i for i in mapped if not by[i].get('hidden')]
            domains=list(dict.fromkeys(by[i]['domain'] for i in guest_ids))
            for domain in domains:
                tab='overview' if domain=='convergence' else domain
                f.locator('#tab-'+tab).click()
                for id in guest_ids:
                    if by[id]['domain']!=domain:continue
                    compact=f.locator('.node.compact[data-id="'+id+'"] .ucAchievementSprite')
                    compact.wait_for(state='attached');check_image(compact,id,32)
                # Domain roots preserve original icons, unless explicitly mapped root assets exist.
                if not M['roots']:
                    assert not f.locator('.ucBranchRoot .ucAchievementRootSprite').count()
                choose(f,'expandedView')
                for id in guest_ids:
                    if by[id]['domain']!=domain:continue
                    check_image(f.locator('.node.expanded[data-id="'+id+'"] .ucAchievementSprite'),id,48)
                choose(f,'treeView')
            # Check shared old symbol never inherits another achievement's new art.
            f.locator('#tab-physical').click()
            overlap=next((n for n in C['achievements'] if n['domain']=='physical' and not n.get('hidden') and n['id'] not in mapped and any(x['icon']==n['icon'] and x['id'] in mapped for x in C['achievements'])),None)
            if overlap:
                fallback(f.locator('.node[data-id="'+overlap['id']+'"]'))
            # Tooltip on desktop actual interactive tree; focused skill brings first approved node into view.
            first=next((i for i in guest_ids if by[i]['domain']=='physical'),guest_ids[0])
            f.locator('#tab-'+('overview' if by[first]['domain']=='convergence' else by[first]['domain'])).click()
            if by[first]['domain']!='convergence':
                f.locator('#skillJump').select_option(by[first]['skill'])
            page.wait_for_timeout(160)
            if w>=1000:
                f.locator('.node[data-id="'+first+'"]').hover()
                f.locator('#ucNodeTooltip').wait_for(state='visible')
                check_image(f.locator('#ucNodeTooltip .ucAchievementSprite'),first,48)
                page.screenshot(path=str(out/f'{device}-mapped-tooltip.png'))
                f.locator('#viewToggle').hover()
            page.mouse.move(1,1);page.screenshot(path=str(out/f'{device}-mapped-tree.png'))
            # Actual search and details for every mapped guest-visible ID.
            f.locator('#tab-overview').click()
            for id in guest_ids:
                if not f.locator('#findAchievement').is_visible():f.locator('#searchToggle').click()
                f.locator('#findAchievement').fill(by[id]['title'])
                loc=f.locator('#milestoneList .listItem img[data-uc-sprite-key="'+id+'"]')
                loc.wait_for();check_image(loc,id,48)
                loc.click();f.locator('#milestoneTitle').wait_for()
                assert f.locator('#milestoneTitle').inner_text()==by[id]['title']
                check_image(f.locator('#detailIcon .ucAchievementSprite'),id,32)
                assert not f.locator('#action').is_visible()
                if id==first:page.screenshot(path=str(out/f'{device}-mapped-detail.png'))
                f.locator('#close').click()
            assert not page.evaluate("Object.keys(localStorage).some(k=>k.startsWith('uc-core-v1:'))")
            f.locator('#return').click();page.locator('#menuScene[aria-hidden="false"]').wait_for()
            # Synthetic public profile fixture via the real page, not copied HTML.
            profile_ids=[i for i in guest_ids if by[i]['kind']!='final']
            ids=profile_ids[:4]
            legacy=page.evaluate("()=>{for(const [domain,items] of Object.entries(ucLegacyTrees)){const n=items.find(n=>n.tracking?.kind==='manual'&&!n.retired);if(n)return {domain,id:n.id,name:n.name}}}")
            assert legacy
            current=overlap or next((n for n in C['achievements'] if n['id'] not in mapped and not n.get('hidden') and n['kind']!='final'),None)
            if current is None:current=by[profile_ids[4]]
            slots=[by[i]['domain']+'/'+i for i in ids]+[current['domain']+'/'+current['id'],legacy['domain']+'/'+legacy['id']]
            entries={key:{'value':1,'date':'2026-12-29'} for key in slots}
            for id in profile_ids:entries[by[id]['domain']+'/'+id]={'value':1,'date':'2026-12-29'}
            visitor={'id':'sprite-public-fixture','player_id':42,'name':'Sprite fixture','appearance':{},'progress':{'entries':entries,'presentation':{'slots':slots},'daily':{},'records':{}}}
            page.evaluate("m=>showMemberProfile(m)",visitor)
            page.locator('#profile[aria-hidden="false"]').wait_for()
            page.get_by_role('tab',name='Completionist',exact=True).click()
            page.locator('.ucCompletionLegacy summary').click();page.get_by_role('button',name='Domain breakdown',exact=True).click()
            for domain in roots:check_root(page.locator('#pContent .domainList img[data-uc-sprite-key="root-'+domain+'"]'),domain,visible=page.locator('#pContent .domainList').is_visible())
            page.screenshot(path=str(out/f'{device}-profile-domain-art.png'))
            page.get_by_role('button',name='Hall of Fame',exact=True).click()
            shelf=page.locator('#pContent .shelf button')
            assert shelf.count()==6
            for j,id in enumerate(ids):check_image(shelf.nth(j).locator('.ucAchievementSprite'),id,32)
            if current['id'] in mapped:check_image(shelf.nth(4).locator('.ucAchievementSprite'),current['id'],32)
            else:fallback(shelf.nth(4))
            fallback(shelf.nth(5))
            page.screenshot(path=str(out/f'{device}-public-trophies.png'))
            page.get_by_role('button',name='Journey history',exact=True).click()
            for id in profile_ids:check_image(page.locator('#pContent .event img[data-uc-sprite-key="'+id+'"]'),id,32)
            legacy_row=page.locator('#pContent .event').filter(has_text=legacy['name']).filter(has_text=re.compile(r'\(legacy\)'))
            assert legacy_row.count()>=1
            fallback(legacy_row.first)
            page.screenshot(path=str(out/f'{device}-public-history.png'))
            page.locator('#pBack').click();page.locator('#menuScene[aria-hidden="false"]').wait_for()
            # Synthetic owner, inject a local member fixture and replace remote publish
            # with a no-op. The real profile DOM, navigation and picker are exercised.
            page.evaluate("""({ids,entries,slots})=>{
              const real=window.UC;
              window.UC={...real,uid:'sprite-member-fixture',self:{role:'Member',profile:{name:'Sprite member fixture',progress:{entries},appearance:{}}},publishProgress:async()=>({fixture:true})};
              questStore.select('uc-quests-v1:sprite-member-fixture');questStore.setReady();
              for(const [key,value] of Object.entries(entries)){
                const [domain,id]=key.split('/'),storeKey='uc-core-v1:'+domain+':sprite-member-fixture';
                const state=JSON.parse(localStorage.getItem(storeKey)||'{}');state[id]=value;localStorage.setItem(storeKey,JSON.stringify(state));
              }
              localStorage.setItem('uc-profile-v1:sprite-member-fixture',JSON.stringify({slots:[slots[0]]}));
              applyMember(UC.self);
              openProfile();
            }""",{'ids':guest_ids,'entries':entries,'slots':slots})
            page.locator('#profile[aria-hidden="false"]').wait_for()
            page.get_by_role('tab',name='Completionist',exact=True).click()
            page.locator('.ucCompletionLegacy summary').click()
            page.get_by_role('button',name='Hall of Fame',exact=True).click()
            check_image(page.locator('#pContent .shelf button').first.locator('.ucAchievementSprite'),ids[0],32)
            page.locator('#pContent .shelf button').nth(1).click()
            picker=page.locator('#profile dialog.wardrobe')
            picker.wait_for()
            for id in profile_ids:
                if id==ids[0]:continue
                check_image(picker.locator('img[data-uc-sprite-key="'+id+'"]'),id,32)
            page.screenshot(path=str(out/f'{device}-member-trophy-picker.png'))
            picker.get_by_role('button',name='Cancel',exact=True).click()
            # Body/title/progress codes are unchanged; no account or external service.
            assert not blocked and not errors and not bad and not writes,(device,blocked,errors,bad,writes)
            print(device,'PASS all seven exact domain roots/tabs, mapped compact, expanded, search/detail, tooltip (desktop), same-symbol fallback, public trophy/history, member picker, legacy fallback, no network writes/JS/HTTP errors',flush=True)
            ctx.close()
        # Actual browser file load failure: deliberately abort exactly one
        # reviewed image, then confirm the existing symbol remains accessible.
        # This is isolated and must never be treated as a successful remaster.
        ctx=browser.new_context(viewport={'width':1440,'height':900})
        first=next(i for i in mapped if not by[i].get('hidden') and by[i]['domain']!='convergence')
        blocked=[];aborted=[]
        path='assets/achievement-icons/'+mapped[first]['file']
        def route_failure(r):
            if r.request.url.startswith(base+path):
                aborted.append(r.request.url);r.abort()
            elif r.request.url.startswith(base) or r.request.url.startswith(('data:','blob:')):r.continue_()
            else:blocked.append(r.request.url);r.abort()
        ctx.route('**/*',route_failure);page=ctx.new_page()
        page.goto(base+'index.html',wait_until='domcontentloaded');page.wait_for_function("typeof window.openChart==='function'&&!!window.UC&&!!window.questStore");page.locator('a[href^="achievements-v2.html"]').click()
        page.locator('#chart[aria-hidden="false"]').wait_for()
        f=page.frame_locator('#chart');f.locator('#tab-'+by[first]['domain']).wait_for();f.locator('#tab-'+by[first]['domain']).click()
        node=f.locator('.node[data-id="'+first+'"]')
        node.locator('svg,.ucItemSprite:not(.ucAchievementSprite)').wait_for(state='attached')
        fallback(node);assert aborted and not blocked
        previous=len(aborted)
        choose(f,'expandedView');fallback(f.locator('.node[data-id="'+first+'"]'))
        assert len(aborted)==previous,'Avoid retry loops after failed native sprite'
        page.screenshot(path=str(out/'missing-sprite-fallback.png'))
        ctx.close();print('Actual decoded-image request failure PASS: original art visible in both modes, no retry',flush=True)
        browser.close()
    finally:server.shutdown();server.server_close()
