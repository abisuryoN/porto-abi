"""Exercise the actual work timeline on Vite preview in fresh touch contexts."""
import json
from pathlib import Path
import sys
from playwright.sync_api import expect, sync_playwright

OUT = Path('.taste-skill/work-mobile')
OUT.mkdir(exist_ok=True, parents=True)
BASE = 'http://127.0.0.1:4173'
SIZES = [(320,568),(360,740),(375,812),(390,844),(414,896),(430,932),(1440,900)]


def position(page, fraction):
    page.evaluate("""ratio=>{
      const r=document.querySelector('.work-rail').getBoundingClientRect()
      scrollTo({behavior:'instant',top:scrollY+r.top+r.height*ratio-innerHeight/2})
    }""", fraction)
    page.wait_for_timeout(110)


def plane(page):
    return page.evaluate("""()=>{
      const box = selector=>document.querySelector(selector).getBoundingClientRect()
      const r=box('.work-rail'), p=box('.work-plane')
      const rotation=new DOMMatrix(getComputedStyle(document.querySelector('.work-plane')).transform)
      const y = p.y+p.height/2
      return {x:p.x+p.width/2, y, offset:y-r.y, down:rotation.b>0, error:y-innerHeight/2, scroll:scrollY}
    }""")


def verify_layout(page, mobile):
    info = page.evaluate("""()=>{
      const mid = innerWidth/2
      function boxes(selector) {
        return [...document.querySelectorAll(selector)].map(el=>el.getBoundingClientRect())
      }
      const rail=boxes('.work-rail')[0]
      const text=boxes('.milestone article')
      const visual=boxes('.work-visual')
      const actions=boxes('.work-links')
      return {
        axis:[rail,...boxes('.work-dot'), ...boxes('.work-plane')].map(b=>b.x+b.width/2-mid),
        sides:text.map(b=>b.x<mid?'L':'R'),
        opposite:text.every((b,i)=>(b.x<mid)!==(visual[i].x<mid) && (b.x<mid)!==(actions[i].x<mid)),
        clearance:Math.min(...[...text,...visual,...actions].map(b=>Math.max(b.left-mid,mid-b.right))),
        overflow:document.documentElement.scrollWidth>innerWidth,
        clipped:[...document.querySelectorAll('.milestone :is(h3,p,button,a,figcaption)')]
          .filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>[el.className,el.scrollWidth,el.clientWidth]),
        heights:boxes('.milestone').map(b=>Math.round(b.height))
      }
    }""")
    assert not info['overflow'] and not info['clipped'], info
    if mobile:
        assert all(abs(x) <= .1 for x in info['axis']), info
        assert info['sides'] == ['L','R','L'] and info['opposite'], info
        assert info['clearance'] >= 15.9, info
    else:
        assert info['sides'] == ['L','L','L'] and info['axis'][0]<-500, info
    return info


def exercise(browser, engine, w, h):
    mobile = w <= 710
    page = browser.new_page(viewport=dict(width=w,height=h), is_mobile=mobile, has_touch=mobile)
    page.set_default_timeout(9500)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    path = OUT / f'{engine}-{w}'
    path.mkdir(exist_ok=True)
    try:
        page.goto(BASE + '/#experience')
        timeline = page.locator('.work-timeline')
        timeline.evaluate("""async el=>{
          await document.fonts.ready
          await Promise.all([...el.querySelectorAll('img')].map(im=>{im.loading='eager';return im.decode()}))
        }""")
        page.wait_for_timeout(900)
        assert not page.locator('.intro').count()
        info=verify_layout(page, mobile)
        positions=[]
        for f in (.06,.18,.38,.61,.83,.98,.81,.52,.31,.12):
            position(page, f)
            p=plane(page)
            assert abs(p['error'])<=1.1, p
            if positions:
                assert p['down'] == (p['scroll']>positions[-1]['scroll']), (positions[-1],p)
            positions.append(p)
        page.wait_for_timeout(450)
        assert plane(page)==positions[-1], (plane(page),positions[-1])
        page.screenshot(path=path/'up.png',caret='initial')
        position(page, .51)
        page.wait_for_timeout(750)
        page.screenshot(path=path/'down.png',caret='initial')
        # Visit each entry to let its normal reveal finish before capturing
        # the entire section without a fixed navigation bar across the image.
        page.locator('.navbar,.dock').evaluate_all("els=>els.forEach(el=>el.style.visibility='hidden')")
        page.locator('#experience').screenshot(path=path/'timeline.png',caret='initial')
        page.locator('.navbar,.dock').evaluate_all("els=>els.forEach(el=>el.style.visibility='')")
        def activate(button):
            button.evaluate("el=>el.scrollIntoView({behavior:'instant',block:'center'})")
            button.tap() if mobile else button.click()
        for index,button in enumerate(page.locator('.work-links button').all()):
            activate(button)
            target=page.locator('#'+button.get_attribute('aria-controls'))
            expect(target).to_be_visible()
            page.wait_for_timeout(200)
            verify_layout(page,mobile)
            if index==1:
                page.screenshot(path=path/'details.png',caret='initial')
            activate(button)
            expect(target).to_be_hidden()
        image=page.locator('.work-visual .expand').first
        activate(image)
        expect(page.locator('dialog[open] img')).to_be_visible()
        page.keyboard.press('Escape')
        expect(image).to_be_focused()
        if mobile:
            page.locator('.dock-lang').tap()
        else:
            # Move off the project preview so that its hover zoom has ended
            # when checking for clipped labels in the English layout.
            page.mouse.move(0,0)
            page.locator('.navbar-avatar-link').focus()
            page.locator('.lang-btn').press('Enter')
        expect(page.locator('#work-title')).to_have_text('Professional experience')
        page.wait_for_timeout(650)
        verify_layout(page,mobile)
        if w in (320,390):
            page.locator('#experience').screenshot(path=path/'english.png',caret='initial')
        assert not errors, errors
        (path/'measurements.json').write_text(json.dumps(dict(**info,positions=positions),indent=2))
        print('PASS',engine,w,info['heights'],flush=True)
    except Exception:
        page.screenshot(path=path/'failure.png',caret='initial')
        raise
    finally:
        page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        for engine in ('chrome','webkit'):
            if len(sys.argv)>1 and sys.argv[1]!=engine:continue
            browser=pw.chromium.launch(channel='chrome') if engine=='chrome' else pw.webkit.launch()
            for width,height in SIZES:
                if len(sys.argv)>2 and str(width) not in sys.argv[2:]:continue
                exercise(browser,engine,width,height)
            browser.close()
