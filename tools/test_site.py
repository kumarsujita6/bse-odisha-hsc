from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
from pathlib import Path
import json, os, tempfile, threading
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
base = root.parent
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=base))
threading.Thread(target=server.serve_forever,daemon=True).start()
def data(name):return json.loads((root/'data'/(name+'.json')).read_text())
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--no-sandbox'])
 page=browser.new_page();errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
 page.goto(f'http://127.0.0.1:{server.server_port}/{root.name}/')
 page.wait_for_selector('.card')
 tab=lambda name:page.locator('[data-view="'+name+'"]').click()
 sel=lambda field,value:page.locator('#'+field).select_option(value)
 status=lambda:page.locator('#status').inner_text()
 assert status()==f"15 of {len(data('practice'))} practice questions"
 while page.locator('#more').is_visible():
  page.click('#more')
 assert page.locator('.card').count()==len(data('practice'))
 tab('history');sel('subject','MTH');sel('year','2026');sel('marks','5')
 assert page.locator('.card').count()>0
 page.locator('#results .card a').first.wait_for()
 assert '2026' in page.locator('.card').first.inner_text()
 opts=page.locator('#chapter option').all_text_contents()
 sel('chapter',opts[-1]);sel('subject','SLE')
 assert page.locator('#chapter').input_value()==''
 page.click('#clear');page.fill('#search','catalytic converter');assert page.locator('.card').count()>=2
 page.click('#clear');page.evaluate("window.dispatchEvent(new Event('beforeprint'))")
 assert page.locator('.card').count()==len(data('questions'))
 assert page.locator('.card details:not([open])').count()==0
 assert page.pdf(format='A4').startswith(b'%PDF-')
 page.evaluate("window.dispatchEvent(new Event('afterprint'))");assert page.locator('.card').count()==15
 tab('priorities'); cards=page.locator('#results .card').all_text_contents()
 assert any('catalytic converter' in x and '2023' in x and '2025' in x for x in cards)
 tab('archive'); assert page.locator('.archive-row').count()==84
 sel('year','2021');assert page.locator('.archive-row').count()==7 and 'cancelled' in page.locator('#results').inner_text().lower()
 page.click('#clear');tab('quiz')
 practice=[i for i in data('practice') if 'options' in i];assert page.locator('fieldset').count()==len(practice)
 for i,q in enumerate(practice[:2]):
  j=(q['correct']+i)%4
  page.locator('input[name="'+q['id']+'"][value="'+str(j)+'"]').check()
 page.click('#grade');assert f'Score 1 / {len(practice)}' in page.locator('#results').inner_text()
 page.click('#grade');assert page.locator('input:checked').count()==0
 for sub in data('syllabus')['subjects']:
  sel('subject',sub);assert page.locator('fieldset').count()>0
 page.click('#clear')
 page.set_viewport_size({'width':360,'height':800})
 for name in ['practice','history','priorities','quiz','archive']:
  tab(name)
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),name
 page.locator('.archive-row').first.click()
 assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),'open archive'
 assert not errors,errors
 browser.close()
server.shutdown()
print('PASS: all five views, seven quiz subjects, combined filters, pagination, print, distinct-year evidence, grading, cancellation and 360px viewport.')
