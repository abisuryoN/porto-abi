"""Targeted motion, context loss, low-power and routing tests for Vite preview."""
import time
from playwright.sync_api import expect, sync_playwright
from intro import BASE, OUT, centre, dismiss_intro, swing


def scenarios(browser):
    issues = []

    def new(**options):
        page = browser.new_page(viewport=dict(width=390, height=844), has_touch=True, is_mobile=True, **options)
        page.on('pageerror', lambda e: issues.append(str(e)))
        page.on('console', lambda m: issues.append(m.text) if m.type == 'error' else None)
        return page

    p = new(reduced_motion='reduce')
    p.goto(BASE + '/en/')
    p.locator('.intro-scene canvas').wait_for()
    expect(p.locator('.intro-tools span')).to_be_hidden()
    assert not p.evaluate("performance.getEntriesByType('resource').some(r=>r.name.includes('/scene-'))")
    p.keyboard.press('Tab')
    expect(p.locator('.intro-grip')).to_be_focused()
    p.keyboard.press('Enter')
    p.wait_for_timeout(180)
    p.screenshot(path=OUT / 'reduced.png')
    p.keyboard.press('Escape')
    p.locator('.intro').wait_for(state='detached', timeout=1700)
    expect(p.locator('.hero-cutout')).to_be_visible()
    p.close()
    print('PASS reduced motion, keyboard', flush=True)

    p = new()
    p.add_init_script("""const get = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function(type, ...args) {
        return type.startsWith('webgl') ? null : get.call(this, type, ...args)
      }""")
    p.goto(BASE)
    p.locator('.intro-scene canvas').wait_for()
    p.wait_for_timeout(2300)
    assert p.evaluate("!!document.querySelector('.intro-scene canvas').getContext('2d')")
    p.screenshot(path=OUT / 'no-webgl.png')
    swing(p, p.context.new_cdp_session(p), 390, 844)
    dismiss_intro(p)
    p.close()
    print('PASS no WebGL, touch, close', flush=True)

    p = new(device_scale_factor=3)
    cdp = p.context.new_cdp_session(p)
    cdp.send('Emulation.setCPUThrottlingRate', dict(rate=4))
    cdp.send('Emulation.setHardwareConcurrencyOverride', dict(hardwareConcurrency=2))
    p.goto(BASE)
    p.locator('.intro-scene canvas').wait_for()
    assert p.evaluate("document.querySelector('.intro-scene canvas').width <= innerWidth*1.25")
    p.wait_for_timeout(2600)
    swing(p, cdp, 390, 844)
    p.evaluate("""document.querySelector('.intro-scene canvas').getContext('webgl2')
      .getExtension('WEBGL_lose_context').loseContext()""")
    p.wait_for_timeout(500)
    assert p.evaluate("!!document.querySelector('.intro-scene canvas').getContext('2d')")
    p.set_viewport_size({'width': 844, 'height': 390})
    p.wait_for_timeout(400)
    p.screenshot(path=OUT / 'landscape.png')
    cdp.send('Emulation.setCPUThrottlingRate', dict(rate=1))
    dismiss_intro(p)
    p.close()
    print('PASS 4x CPU throttle, two logical CPUs, DPR 3, context loss, resize', flush=True)

    p = new()
    p.goto(BASE)
    expect(p.locator('.intro-close')).to_be_focused()
    assert p.evaluate("sessionStorage.getItem('portfolio-intro')") is None
    p.reload()
    expect(p.locator('.intro-close')).to_be_focused()
    assert p.evaluate("sessionStorage.getItem('portfolio-intro')") is None
    dismiss_intro(p)
    assert p.evaluate("sessionStorage.getItem('portfolio-intro')") == 'closed'
    p.reload()
    assert not p.locator('html[data-intro], .intro').count()
    p.goto(BASE + '/?intro=1')
    expect(p.locator('.intro-close')).to_be_focused()
    p.locator('.intro-scene canvas').wait_for()
    p.emulate_media(reduced_motion='reduce')
    expect(p.locator('.intro-tools span')).to_be_hidden()
    expect(p.locator('.intro-scene canvas')).to_be_visible()
    dismiss_intro(p)
    p.close()
    print('PASS reload before/after close, forced replay and live motion preference', flush=True)

    p = new()
    p.add_init_script("sessionStorage.setItem('portfolio-intro','seen')")
    p.goto(BASE)
    expect(p.locator('.intro-close')).to_be_focused()
    dismiss_intro(p)
    assert p.evaluate("sessionStorage.getItem('portfolio-intro')") == 'closed'
    p.close()

    p = new()
    def delayed_bundle(route):
        time.sleep(6.35)
        route.continue_()
    p.route('**/assets/index-*.js', delayed_bundle)
    p.goto(BASE)
    expect(p.locator('.intro-scene canvas')).to_be_visible()
    assert p.evaluate("sessionStorage.getItem('portfolio-intro')") is None
    p.close()
    print('PASS legacy marker and application load longer than 6s', flush=True)

    p = new()
    pending = []
    p.route('**/scene-*.js', lambda route: pending.append(route))
    p.goto(BASE, wait_until='domcontentloaded')
    canvas = p.locator('.intro-scene canvas')
    canvas.wait_for()
    assert len(pending) == 1 and canvas.evaluate("c => !!c.getContext('2d')")
    p.wait_for_timeout(1500)
    cdp = p.context.new_cdp_session(p)
    x, y = centre(p)
    cdp.send('Input.dispatchTouchEvent', dict(type='touchStart', touchPoints=[dict(x=x, y=y)]))
    cdp.send('Input.dispatchTouchEvent', dict(type='touchMove', touchPoints=[dict(x=x+65, y=y-68)]))
    p.wait_for_timeout(350)
    raised = centre(p)
    assert raised[0] > x + 45 and raised[1] < y - 38, raised
    pending[0].continue_()
    for _ in range(45):
        if canvas.evaluate("c => !!c.getContext('webgl2')"):
            break
        p.wait_for_timeout(150)
    else:
        raise AssertionError('Slow WebGL scene did not replace temporary Canvas')
    assert abs(centre(p)[0] - raised[0]) < 10
    cdp.send('Input.dispatchTouchEvent', dict(type='touchEnd', touchPoints=[]))
    dismiss_intro(p)
    p.close()
    print('PASS canvas to WebGL during touch drag on a delayed network', flush=True)

    p = new()
    p.route('**/scene-*.js', lambda route: route.fulfill(content_type='text/javascript', body='export {}'))
    p.goto(BASE)
    expect(p.locator('.intro-close')).to_be_focused()
    p.locator('.intro-scene canvas').wait_for()
    assert p.evaluate("!!document.querySelector('.intro-scene canvas').getContext('2d')")
    p.keyboard.press('Escape')
    p.locator('.intro').wait_for(state='detached')
    expect(p.locator('.hero-h1')).to_be_visible()
    p.close()
    print('PASS interactive fallback and Escape when scene unavailable', flush=True)

    p = new()
    p.add_init_script("Object.defineProperty(window,'sessionStorage',{get(){throw new Error('disabled')}})")
    p.goto(BASE)
    expect(p.locator('.intro-scene canvas')).to_be_visible()
    dismiss_intro(p)
    p.reload()
    expect(p.locator('.hero-h1')).to_be_visible()
    p.locator('.proj-carousel').press('ArrowRight')
    expect(p.locator('.proj-count')).to_have_text('2 dari 6')
    p.close()
    p = new()
    p.goto(BASE + '/en/projects/taat/?intro=1')
    expect(p.locator('.case h1')).to_be_visible()
    assert not p.locator('html[data-intro], .intro').count()
    p.locator('.case-back').click()
    expect(p.locator('.proj-carousel')).to_be_in_viewport()
    assert not p.locator('html[data-intro], .intro').count()
    assert p.evaluate("sessionStorage.getItem('portfolio-intro')") is None
    p.goto(BASE + '/en/')
    expect(p.locator('.intro-scene canvas')).to_be_visible()
    p.close()
    print('PASS disabled storage, direct English case and return', flush=True)
    assert not issues, issues


if __name__ == '__main__':
    with sync_playwright() as pw:
        chrome = pw.chromium.launch(channel='chrome')
        scenarios(chrome)
        chrome.close()
