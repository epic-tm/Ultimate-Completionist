"""Run from repo root: python master/knowledge/test-browser.py (Playwright + Chromium required)."""
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
import os, json
ROOT=Path(__file__).resolve().parents[2]
OUT=Path(os.environ.get('UC_KNOWLEDGE_SCREENSHOTS','/tmp/uc-knowledge-screenshots'));OUT.mkdir(parents=True,exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a): pass
http=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(ROOT)));Thread(target=http.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{http.server_port}/master/knowledge/index.html'
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('UC_CHROMIUM','/tmp/uc-browser-bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 errors=[]
 desktop=browser.new_page(viewport={'width':1440,'height':900},device_scale_factor=1)
 desktop.on('pageerror',lambda e: errors.append(str(e)))
 desktop.goto(base);desktop.wait_for_selector('.book-row');desktop.wait_for_function('document.fonts.status === "loaded"');assert desktop.locator('.book-row').count()==106
 desktop.screenshot(path=str(OUT/'desktop-library.png'))
 assert desktop.get_by_role('button',name='Encyclopedia').get_attribute('aria-pressed')=='true'
 desktop.locator('#search').fill('force');assert desktop.locator('.book-row').count()>=1
 desktop.locator('.book-row').filter(has_text='Forces and Newton’s laws').click();desktop.wait_for_selector('.cover-head h2');assert 'Newton' in desktop.locator('.cover-head h2').inner_text();desktop.wait_for_timeout(350)
 assert desktop.locator('.diagram svg').count()==1
 assert desktop.get_by_role('link',name='Study in Recall').get_attribute('href').endswith('article=knowledge.physics.forces')
 assert desktop.get_by_role('link',name='Knowledge Arena').get_attribute('href').endswith('article=knowledge.physics.forces')
 desktop.get_by_role('button',name='Bookmark',exact=True).click();assert desktop.get_by_role('button',name='Bookmarked ★').get_attribute('aria-pressed')=='true'
 desktop.screenshot(path=str(OUT/'desktop-article.png'))
 desktop.locator('.recall-item summary').first.click();assert desktop.locator('.recall-item').first.get_attribute('open') is not None
 desktop.get_by_role('link',name='Motion, speed and acceleration Physics',exact=False).click();assert 'Motion' in desktop.locator('.cover-head h2').inner_text()
 desktop.goto(base+'?mode=handbook&achievement=physical%2Fp-run5');desktop.wait_for_selector('.cover-head');assert desktop.locator('.cover-head h2').inner_text()=='Distance running'
 desktop.wait_for_timeout(300);assert 'physical%2Fp-run5' in desktop.locator('.achievement-entry a').nth(1).get_attribute('href') or desktop.locator('.achievement-entry a[href*="physical%2Fp-run5"]').count()==1
 desktop.locator('.check-item input').first.check();desktop.reload();desktop.wait_for_selector('.check-item');assert desktop.locator('.check-item input').first.is_checked();assert '1/' in desktop.locator('.progress-line').inner_text()
 desktop.screenshot(path=str(OUT/'desktop-handbook-milestones.png'));desktop.evaluate('window.scrollTo(0,0)');desktop.screenshot(path=str(OUT/'desktop-handbook.png'))
 desktop.goto(base+'?mode=encyclopedia&paths=1');assert desktop.locator('.path-group').count()==16
 desktop.goto(base+'?mode=encyclopedia&saved=1');assert desktop.locator('.book-row').count()==1
 assert desktop.locator('.book-row strong').inner_text()=='Forces and Newton’s laws'
 desktop.goto(base);desktop.locator('#categorySelect').count();desktop.locator('.category').filter(has_text='Mathematics').click();desktop.locator('#level').select_option('Advanced');assert desktop.locator('.book-row').count()==6
 assert desktop.evaluate('document.documentElement.scrollWidth <= innerWidth')
 # Verify keyboard focus and every interactive item has a perceivable label on review screen.
 desktop.locator('#search').focus();desktop.keyboard.press('Tab');assert desktop.evaluate('document.activeElement?.id')=='level'
 assert desktop.locator('img:not([alt])').count()==0
 assert desktop.locator('input:not([aria-label]):not([id])').count()==0
 desktop.goto(base+'?mode=handbook&achievement=physical%2Fp-row2k');desktop.wait_for_selector('[data-candidate-coverage="direct-core"]');assert 'independent assessment' in desktop.locator('[data-candidate-coverage]').inner_text();assert desktop.locator('.cover-head h2').inner_text()=='Indoor rowing: technique to endurance'
 desktop.screenshot(path=str(OUT/'desktop-candidate-rowing.png'))
 assert desktop.locator('.achievement-entry a[href*="physical%2Fp-row2k"]').count()==1
 desktop.goto(base+'?mode=handbook&achievement=creative%2Fc-arrange');desktop.wait_for_selector('[data-candidate-coverage="direct-core"]');assert desktop.locator('.cover-head h2').inner_text()=='Original musical arrangement and texture'
 desktop.goto(base+'?article=knowledge.mathematics.combinatorics');assert 'Advanced' in desktop.locator('.cover-head p').inner_text();desktop.screenshot(path=str(OUT/'desktop-advanced-article.png'))
 desktop.goto(base+'?article=knowledge.mathematics.distributions');desktop.wait_for_selector('.diagram svg');assert desktop.locator('.diagram svg clipPath').count()==1;desktop.screenshot(path=str(OUT/'desktop-depth-distributions.png'));desktop.locator('.diagram').scroll_into_view_if_needed();desktop.screenshot(path=str(OUT/'desktop-depth-diagram.png'))
 desktop.goto(base+'?article=knowledge.music.intervals');assert desktop.get_by_role('link',name='Ear Lab').get_attribute('href').endswith('game=ear');desktop.goto(base+'?guide=skill.chess');assert desktop.get_by_role('link',name='Strategy Arena').get_attribute('href').endswith('game=strategy');desktop.goto(base.replace('index.html','graph.html')+'?entry=knowledge.mathematics.inference');desktop.wait_for_selector('#pre-nodes [data-id="knowledge.mathematics.distributions"]');assert desktop.locator('#next-nodes [data-id="knowledge.mathematics.hypothesis-tests"]').count()==1;desktop.screenshot(path=str(OUT/'desktop-depth-graph.png'))
 desktop.goto(base+'?achievement=technical%2Ft-database');assert desktop.locator('.cover-head h2').inner_text()=='Relational database design and SQL';assert 'Focused pathway' in desktop.locator('.cover-head p').inner_text();assert desktop.locator('#categorySelect').input_value()=='technical';assert desktop.get_by_role('link',name='Study in Recall').get_attribute('href').endswith('guide=skill.relational-database');desktop.wait_for_function('document.fonts.status === "loaded"');desktop.screenshot(path=str(OUT/'desktop-specialist-database.png'));desktop.locator('.recipe-steps').scroll_into_view_if_needed();desktop.screenshot(path=str(OUT/'desktop-specialist-exercises.png'))
 desktop.goto(base+'?guide=skill.system-administration');assert desktop.locator('.cover-head h2').inner_text()!='Relational database design and SQL';assert desktop.get_by_role('link',name='Relational database design and SQL Handbook',exact=False).count()==1
 desktop.close()
 mobile=browser.new_page(viewport={'width':390,'height':844},device_scale_factor=1,is_mobile=True,has_touch=True)
 mobile.on('pageerror',lambda e: errors.append(str(e)))
 mobile.goto(base);mobile.wait_for_selector('.book-row');mobile.wait_for_function('document.fonts.status === "loaded"');assert mobile.locator('#browser').is_visible();assert not mobile.locator('#content').is_visible();mobile.screenshot(path=str(OUT/'mobile-library.png'))
 mobile.locator('#categorySelect').select_option('physics');assert mobile.locator('.book-row').count()==10
 mobile.locator('.book-row').filter(has_text='Electric current, voltage and resistance').tap();assert mobile.locator('#content').is_visible();assert not mobile.locator('#browser').is_visible();assert mobile.evaluate('document.documentElement.scrollWidth <= innerWidth');mobile.screenshot(path=str(OUT/'mobile-article.png'))
 mobile.get_by_role('button',name='< Books').tap();assert mobile.locator('#browser').is_visible()
 mobile.get_by_role('button',name='Handbook').tap();mobile.locator('#search').fill('juggling');mobile.locator('.book-row').filter(has_text='Juggling cascade').tap();assert mobile.locator('.cover-head h2').inner_text()=='Juggling cascade';assert mobile.evaluate('document.documentElement.scrollWidth <= innerWidth');mobile.screenshot(path=str(OUT/'mobile-guide.png'))
 mobile.locator('.check-item input').first.check();mobile.reload();assert mobile.locator('.check-item input').first.is_checked()
 mobile.goto(base+'?achievement=technical%2Ft-gis');mobile.wait_for_selector('[data-candidate-coverage="direct-core"]');assert 'Reproducible GIS analysis'==mobile.locator('.cover-head h2').inner_text();assert mobile.evaluate('document.documentElement.scrollWidth <= innerWidth');mobile.screenshot(path=str(OUT/'mobile-candidate-gis.png'))
 mobile.goto(base+'?article=knowledge.chemistry.titration');assert 'Advanced' in mobile.locator('.cover-head p').inner_text();assert mobile.evaluate('document.documentElement.scrollWidth <= innerWidth');mobile.screenshot(path=str(OUT/'mobile-advanced-article.png'))
 mobile.goto(base+'?article=knowledge.physics.thermodynamics');mobile.wait_for_selector('.diagram svg');assert mobile.evaluate('document.documentElement.scrollWidth <= innerWidth');mobile.screenshot(path=str(OUT/'mobile-depth-thermodynamics.png'));mobile.locator('.diagram').scroll_into_view_if_needed();mobile.screenshot(path=str(OUT/'mobile-depth-diagram.png'))
 mobile.goto(base.replace('index.html','graph.html')+'?entry=knowledge.mathematics.inference');mobile.wait_for_selector('#pre-nodes [data-id="knowledge.mathematics.distributions"]');assert mobile.evaluate('document.documentElement.scrollWidth <= innerWidth');mobile.screenshot(path=str(OUT/'mobile-depth-graph.png'))
 mobile.goto(base+'?achievement=communication%2Fk-workshop');assert mobile.locator('.cover-head h2').inner_text()=='Design and deliver an assessed learning workshop';assert mobile.evaluate('document.documentElement.scrollWidth <= innerWidth');mobile.screenshot(path=str(OUT/'mobile-specialist-workshop.png'));mobile.locator('.recipe-steps').scroll_into_view_if_needed();mobile.screenshot(path=str(OUT/'mobile-specialist-exercises.png'));mobile.locator('.check-item input').first.check();mobile.reload();assert mobile.locator('.check-item input').first.is_checked()
 assert not errors,errors
 browser.close()
http.shutdown();print('Desktop/mobile functional flows, direct links, filters, search, prerequisites, bookmarks, milestone persistence, and no overflow passed. Screenshots:',OUT)
