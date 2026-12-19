"""Exercise both back paths from both TAAT entries and non-default slides."""
import json
import os
from pathlib import Path
import sys
from playwright.sync_api import expect, sync_playwright

BASE = os.getenv('PORTFOLIO_URL', 'http://127.0.0.1:4173')
ENGINE = os.getenv('ENGINE', 'chrome')
DIR = Path('.taste-skill/revision') / f'{ENGINE}-{BASE.split(":")[-1]}'
DIR.mkdir(parents=True, exist_ok=True)
SIZES = {320:568, 360:740, 375:812, 390:844, 414:896, 430:932, 768:1024, 1024:768, 1440:900, 1920:1080}
TRACE = """window.framesAtReturn = []
window.viewLog=[]
addEventListener('pagereveal', event => {
  const transition = event.viewTransition
  viewLog.push([!!transition, document.readyState, !!document.querySelector('#footer'),!!window.portfolioNavigation?.returning])
  if (!transition) return
  transition.ready.then(()=>{
    const title = [...document.querySelectorAll('.case h1, .proj-name, .milestone h3')].find(el=>el.style.viewTransitionName==='portfolio-title')
    const o=window.portfolioNavigation?.returning || history.state?.portfolioSource
    const src=o && document.getElementById(o.sourceElementId)
    const l=src?.querySelector(o.imageLink?'.proj-shot a':'.work-links a,.proj-demo')
    framesAtReturn.push({
      title: title?.closest('.proj-slide,.milestone')?.id || title?.tagName,
      offset: l?.getBoundingClientRect().top, x: l?.getBoundingClientRect().left,
      shared:document.getAnimations().some(a=>a.effect?.pseudoElement?.includes('portfolio-title'))
    })
  }).catch(e=>viewLog.push(String(e)))
})"""

def check(browser, width):
    touch = width <= 768
    page = browser.new_page(viewport={'width':width, 'height':SIZES[width]}, has_touch=touch, is_mobile=touch)
    page.add_init_script(TRACE)
    page.set_default_timeout(7000)
    errors, rows = [], []
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
    page.goto(BASE + ('/en/' if width in (360,414,1024) else '/') + '#about')
    page.locator('#experience-taat').wait_for()
    page.wait_for_timeout(850)
    def activate(el):
        el.tap() if touch else el.click()
    def center(el):
        el.evaluate("el=>el.scrollIntoView({block:'center',behavior:'instant'})")
    def transition(title):
        frames=page.evaluate('framesAtReturn')
        if ENGINE=='chrome' or frames:
            assert frames and frames[0]['shared'] and frames[0]['title']==title, (width,title,frames,page.evaluate('viewLog'))
        return frames

    try:
        for section in ('experience','projects'):
            for back in ('link','browser'):
                work = section == 'experience'
                if work:
                    slug = 'taat' if back == 'link' or width == 390 else ('afbenesia' if width%3 else 'ras')
                    source = page.locator('#experience-'+slug)
                    if back == 'browser':
                        center(source)
                        page.wait_for_timeout(380)
                        activate(source.locator('.work-links button'))
                        expect(source.locator('.work-details')).to_be_visible()
                    link = source.locator('.work-links a')
                else:
                    index = 0 if back=='link' else 1 + list(SIZES).index(width)%5
                    center(page.locator('#projects'))
                    for _ in range(index):
                        page.locator('.proj-carousel').press('ArrowRight')
                    page.wait_for_timeout(690)
                    source = page.locator('.proj-slide').nth(index)
                    expect(source).to_have_attribute('aria-hidden','false')
                    slug = source.get_attribute('id')[14:]
                    link = source.locator('.proj-shot a' if back=='browser' else '.proj-demo')
                center(link)
                page.wait_for_timeout(920)
                before = link.bounding_box()
                ident = source.get_attribute('id')
                activate(link)
                expect(page.locator('.case')).to_have_attribute('data-project',slug)
                page.wait_for_timeout(660)
                enter=transition('H1')
                origin=page.evaluate('history.state.portfolioOrigin')
                assert origin['sourceElementId']==ident and origin['sourceSection']==section and origin['projectId']==slug, origin
                assert abs(origin['linkTop']-before['y'])<3, (origin,before)
                if back=='link':
                    activate(page.locator('.case-back'))
                else:
                    page.go_back(wait_until='domcontentloaded')
                page.locator('#experience-taat').wait_for()
                page.wait_for_timeout(850)
                expect(page.locator('.intro')).to_have_count(0)
                returned=transition(ident)
                after=link.bounding_box()
                assert after and abs(after['y']-before['y'])<3 and abs(after['x']-before['x'])<3, (width,ident,back,before,after,returned)
                if returned:
                    assert abs(returned[0]['offset']-before['y'])<3 and abs(returned[0]['x']-before['x'])<3, (width,ident,before,returned)
                if not work:
                    expect(source).to_have_attribute('aria-hidden','false')
                    assert page.locator('.proj-count').inner_text().startswith(str(index+1))
                elif back=='browser':
                    expect(source.locator('.work-details')).to_be_visible()
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
                assert not errors, errors[:2]
                rows.append(dict(section=section,back=back,project=slug,before=before,after=after,entry=enter,returned=returned))
                # WebKit's Playwright screenshot hook injects an inline
                # stylesheet, which this site's CSP correctly blocks.
                if ENGINE=='chrome':
                    page.screenshot(caret='initial',path=DIR/f'{width}-{section}-{back}.png')
                print('PASS',width,ident,back,'dy',round(after['y']-before['y'],2),flush=True)
        (DIR/f'{width}.json').write_text(json.dumps(rows,indent=2))
    except Exception:
        print('failed',page.url,errors[:2],flush=True)
        page.screenshot(caret='initial',path=DIR/f'{width}-failure.png')
        raise
    finally:
        page.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome') if ENGINE=='chrome' else pw.webkit.launch()
        for width in (tuple(map(int,sys.argv[1:])) or SIZES):
            check(browser,width)
        browser.close()
