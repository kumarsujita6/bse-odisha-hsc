"""Exercise the published static entry point, including a GitHub Pages subpath."""
from functools import partial, lru_cache
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import json
import os
import threading
from urllib.request import urlopen

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
@lru_cache(maxsize=None)
def data(name):
    if os.environ.get("HSC_TEST_URL"):
        with urlopen(os.environ["HSC_TEST_URL"].rstrip("/")+"/data/"+name+".json", timeout=30) as reply:
            return json.load(reply)
    return json.loads((root/'data'/f'{name}.json').read_text())

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

server = ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=root.parent))
threading.Thread(target=server.serve_forever,daemon=True).start()
local_url=f'http://127.0.0.1:{server.server_port}/{root.name}/'
url=os.environ.get('HSC_TEST_URL',local_url)
errors=[]
def run():
    with sync_playwright() as driver:
        proxy = os.environ.get('HSC_TEST_PROXY')
        browser=driver.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--no-sandbox'], proxy={'server':proxy} if proxy else None)
        p=browser.new_page(viewport={'width':1280,'height':850}, ignore_https_errors=bool(os.environ.get('HSC_TEST_TRUST_PROXY')))
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
        p.goto(url)
        p.locator('.hero').wait_for()
        def view(name):
            p.evaluate('(v)=>location.hash=v',name)
            p.wait_for_function('(v)=>document.querySelector("nav [aria-current=page]")?.dataset.view===v',arg=name)
        def select(field,value):
            p.locator('#'+field).select_option(value)
        def count(selector):
            return p.locator(selector).count()
        view('subjects')
        for s,sub in data('syllabus')['subjects'].items():
            select('subject',s)
            assert count('.grid .subject')==len(data('chapters')[s])
        p.locator('[data-chdone]').first.click()
        assert p.locator('[data-chdone]').first.get_attribute('aria-pressed')=='true'
        p.locator('.subject a').first.click()
        p.wait_for_selector('.card')
        assert p.locator('#chapter').input_value().startswith('TLH/')
        p.click('#clear')
        select('subject','GSC');select('chapter','GSC/current');select('marks','3')
        p.fill('#search','ଓମ୍ ସଙ୍କେତର')
        assert count('.card')==1
        p.locator('[data-act=answer]').click()
        assert 'V = IR' in p.locator('.response').inner_text(), (p.locator('.card').inner_text(), errors)
        p.locator('[data-act=book]').click();p.locator('[data-act=done]').click()
        select('state','book'); assert count('.card')==1
        select('state','todo'); assert count('.card')==0
        p.click('#clear');p.fill('#search','electricity');assert count('.card')>0
        p.reload();p.wait_for_selector('.card');select('state','book');assert count('.card')==1
        p.click('#clear');p.click('#all');assert count('.response .answer')==count('.card')
        p.click('#all');assert count('.response .answer')==0
        p.click('#more');assert count('.card')>15
        select('subject','MTH')
        p.evaluate("window.dispatchEvent(new Event('beforeprint'))")
        assert count('.card')==len(data('bank/MTH')) and count('.response .answer')==count('.card')
        assert p.pdf(format='A4').startswith(b'%PDF-')
        p.evaluate("window.dispatchEvent(new Event('afterprint'))")
        view('history');select('subject','SLE');select('year','2024');p.fill('#search','oasis')
        assert count('.card')==1 and '#page=3' in p.locator('.card .evidence a').first.get_attribute('href')
        p.click('#clear');select('subject','GSC');select('year','2015');select('chapter','GSC/excrete')
        kidney=p.locator('[data-q="written-15-gsc-5-i"]')
        kidney.locator('[data-act=answer]').click()
        kidney.locator('img[src$="kidney.svg"]').evaluate('(el) => el.decode()')
        assert 'ଗବିକା' in kidney.locator('.answer').inner_text()
        assert '#page=22' in kidney.locator('.evidence a').first.get_attribute('href')
        view('repeats');select('category','exact');text=p.locator('#results').inner_text()
        assert '2023, 2025' in text
        view('probable')
        assert count('.card')>0 and count('.card [data-act=answer]')==count('.card')
        view('quiz')
        for s in data('syllabus')['subjects']:
            select('subject',s);p.click('#startquiz');assert 0<count('.card')<=10
        first=p.locator('.card').first
        q=next(q for q in data('bank/TLH') if q['id']==first.get_attribute('data-q'))
        first.locator('input').nth(q['correct']).check();first.locator('[data-act=check]').click()
        assert '✓' in first.locator('.response').inner_text() and '1 /' in p.locator('#status').inner_text()
        view('archive');assert count('.archive-row')==84
        select('year','2015');select('subject','FLO')
        p.locator('.archive-row > summary').click()
        p.locator('.written-index > summary').click()
        legacy=p.locator('.historical-exercise').first
        legacy.locator('summary').click()
        assert 'ଦ୍ରୌପଦୀ' in legacy.locator('.answer').inner_text()
        legacy.locator('[data-archive-book]').click()
        assert legacy.locator('[data-archive-book]').get_attribute('aria-pressed')=='true'
        p.locator('[data-source-exercise]').first.click()
        p.wait_for_function("document.querySelector('nav [aria-current=page]')?.dataset.view==='history'")
        assert count('.card')==1
        p.locator('[data-act=answer]').click()
        assert count('.response .answer')==1
        view('archive')
        select('year','2021');assert count('.archive-row')==7 and 'ବାତିଲ' in p.locator('#results').inner_text()
        select('year','2019');select('subject','FLO');p.locator('.archive-row summary').click()
        assert 'disabled' in p.locator('#results').inner_text()
        view('sheets');select('subject','MTH');assert 'π' in p.locator('.sheet').inner_text()
        view('mock')
        for subject in data('mock'):
            if subject=='GSC': continue
            p.locator('[data-startexam="'+subject+'"]').click()
            assert count('[data-examq]')==50
            spec=data('mock')[subject]
            exam=p.evaluate("JSON.parse(localStorage.getItem('hsc27-exam-v1'))")
            source={q['id']:q for q in data('bank/'+subject)}
            for part,plan in zip(exam['sections'],spec['sections']):
                assert len(part['mcqs'])==plan['mcq']
                for pair in part['blocks']:
                    assert len(set(pair))==2 and all(source[k]['chapter'] in plan['chapters'] for k in pair)
            all_sections=exam['sections']
            fixed=spec.get('fixed',[])
            for generated,expected in zip(all_sections[len(spec['sections']):],fixed):
                assert generated['blocks']==expected['blocks']
            blocks=[ids for sec in all_sections for ids in sec['blocks']]
            assert sum(source[ids[0]]['marks'] for ids in blocks)==50
            assert len({k for ids in blocks for k in ids})==sum(map(len,blocks))
            if subject in ('FLO','SLE'):assert any(len(ids)==3 for ids in blocks)
            if subject=='SLE':
                p.click('#examfinish');p.click('#confirmfinish')
                assert p.locator('[data-self] option[value="2.5"]').count()==2
                p.locator('[data-self]').first.select_option('2')
                p.click('#resetexam')
                continue
            p.click('#examfinish');p.click('#confirmfinish');p.click('#resetexam')
        p.locator('[data-startexam="GSC"]').click()
        assert count('[data-examq]')==50 and count('[data-slot]')==18
        p.locator('[data-examq] input').first.check()
        p.locator('[data-alt="0-0"]').nth(1).check()
        p.locator('textarea').first.fill('ମୋର ଲିଖିତ ଉତ୍ତର')
        p.reload();p.wait_for_selector('#clock')
        assert p.locator('textarea').first.input_value()=='ମୋର ଲିଖିତ ଉତ୍ତର'
        assert count('[data-examq] :checked')==1
        p.click('#examfinish');p.click('#cancelfinish');assert count('#clock')==1
        p.evaluate("""() => { const k='hsc27-exam-v1', e=JSON.parse(localStorage.getItem(k)); e.deadline=Date.now()-1000; localStorage.setItem(k,JSON.stringify(e)); }""")
        p.reload();p.wait_for_selector('#examtotal')
        assert count('textarea')==0
        for item in p.locator('[data-self]').all(): item.select_option('0')
        assert '/ 100' in p.locator('#examtotal').inner_text()
        p.click('#resetexam')
        p.set_viewport_size({'width':360,'height':800})
        for v in ['home','subjects','bank','history','repeats','probable','quiz','mock','sheets','archive']:
            view(v)
            assert p.evaluate('document.documentElement.scrollWidth <= innerWidth'),v
        p.locator('#menu summary').click();assert p.locator('nav').is_visible()
        assert not errors,errors
        browser.close()
try:
    run()
finally:
    server.shutdown()
print('PASS: 10 views, 7 subject banks, chapter navigation and tracking, combined filters, search, references, repeat evidence, persistent bookmarks and answers, print, all-subject quizzes, seven 100-mark timed mocks, alternative selection, reload, expiry, scoring and mobile layout.')

