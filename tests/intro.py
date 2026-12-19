"""Exercise the real intro on Vite preview and save optional Chrome recordings."""
import json
import os
from pathlib import Path
import sys
from playwright.sync_api import expect, sync_playwright

BASE = os.getenv('PORTFOLIO_URL', 'http://127.0.0.1:4173')
OUT = Path('.taste-skill/intro')
SIZES = [(320, 568), (360, 740), (390, 844), (430, 932), (768, 1024),
         (1024, 768), (1440, 900), (1920, 1080)]


def dismiss_intro(page):
    if page.locator('html[data-intro]').count():
        page.locator('.intro-close').click()
        page.locator('.intro').wait_for(state='detached')


def centre(page):
    box = page.locator('.intro-grip').bounding_box()
    return tuple(round(box[pos] + box[dim] / 2) for pos, dim in [('x', 'width'), ('y', 'height')])


def swing(page, cdp, width, height, record=False):
    touch = width <= 768
    x, y = centre(page)
    start = x, y
    span = min(0.20 * width, 0.30 * height)
    if touch:
        def send(kind, points):
            cdp.send('Input.dispatchTouchEvent', dict(type=kind, touchPoints=points))
        send('touchStart', [dict(x=x, y=y)])
    else:
        page.mouse.move(x, y)
        page.mouse.down()

    def drag(dx, dy):
        nonlocal x, y
        steps = 9 if record else 6
        for n in range(1, steps + 1):
            px, py = x + dx * n / steps, y + dy * n / steps
            if touch:
                send('touchMove', [dict(x=px, y=py)])
            else:
                page.mouse.move(px, py)
            page.wait_for_timeout(25)
        x, y = x + dx, y + dy
        page.wait_for_timeout(160)

    drag(span, -height * .12)
    raised = centre(page)
    assert raised[0] > start[0] + span * .45 and raised[1] < start[1] - height * .05, (start, raised)
    if record:
        page.screenshot(path=OUT / f'{width}-drag.png')
    drag(-span * 2, height * .19)
    pulled = centre(page)
    assert pulled[0] < start[0] - span * .4 and pulled[1] > raised[1] + height * .075, (raised, pulled)
    if touch:
        send('touchEnd', [])
    else:
        page.mouse.up()
    positions = []
    for _ in range(12):
        page.wait_for_timeout(95)
        positions.append(centre(page)[0])
    assert max(positions) > start[0] + span * .08, positions
    assert page.evaluate('scrollY') == 0
    return dict(raised=raised, pulled=pulled, release_x=positions)


def exercise(browser, width, height, record):
    touch = width <= 768
    en = width in (360, 390, 1024, 1920)
    viewport = dict(width=width, height=height)
    options = dict(record_video_dir=str(OUT), record_video_size=viewport) if record else {}
    page = browser.new_page(viewport=viewport, is_mobile=touch, has_touch=touch, **options)
    page.set_default_timeout(9500)
    cdp = page.context.new_cdp_session(page)
    issues = []
    page.on('pageerror', lambda err: issues.append(str(err)))
    page.on('console', lambda msg: issues.append(msg.text) if msg.type == 'error' else None)
    page.goto(BASE + ('/en/' if en else '/'))
    expect(page.locator('.intro-close')).to_be_focused()
    expect(page.locator('.intro-tools span')).to_have_text('Drag and swing the card' if en else 'Tarik dan ayunkan kartu')
    page.locator('.intro-scene canvas').wait_for()
    assert page.evaluate("""() => {
        window.gl = document.querySelector('.intro-scene canvas').getContext('webgl2')
        return !!gl && document.documentElement.scrollWidth <= innerWidth
    }""")
    page.wait_for_timeout(2300)
    x, y = centre(page)
    assert abs(x - width / 2) < width * .11 and abs(y - height / 2) < height * .05
    page.screenshot(path=OUT / f'{width}-card.png')
    motion = swing(page, cdp, width, height, record)
    if record:
        page.wait_for_timeout(640)
        flip = page.locator('.intro-tools button')
        flip.tap() if touch else flip.click()
        page.wait_for_timeout(1640)
        page.screenshot(path=OUT / f'{width}-reverse.png')
        flip.tap() if touch else flip.click()
        page.wait_for_timeout(1250)
    if width == 1024:
        page.keyboard.press('Escape')
    elif width == 320:
        page.locator('.intro-close').press('Enter')
    elif touch:
        page.locator('.intro-close').tap()
    else:
        page.locator('.intro-close').click()
    expect(page.locator('.intro-welcome')).to_be_visible()
    expect(page.locator('.intro-word').last).to_have_css('opacity', '1')
    lines = page.locator('.intro-word')
    expect(lines).to_have_text((['WELCOME TO', 'MY PORTFOLIO'] if en else ['SELAMAT DATANG', 'DI PORTOFOLIO']) + ['ABI SURYO NEGORO'])
    assert lines.evaluate_all('els=>els.every(el=>el.scrollWidth <= innerWidth)')
    assert page.locator('.intro-scene canvas').count() == 0
    page.screenshot(path=OUT / f'{width}-greeting.png')
    page.locator('.intro').wait_for(state='detached')
    assert page.evaluate('window.gl.isContextLost()')
    assert page.evaluate("!document.documentElement.dataset.intro && getComputedStyle(document.body).overflowY!=='hidden'")
    page.wait_for_timeout(1150)
    expect(page.locator('.hero-h1')).to_be_visible()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    if not record:
        page.reload()
        expect(page.locator('.hero-h1')).to_be_visible()
        assert page.locator('html[data-intro], .intro').count() == 0
        assert not page.evaluate("performance.getEntriesByType('resource').some(e=>/\\/(Intro|scene)-/.test(e.name))")
        page.locator('#home .btn').click()
        expect(page.locator('.proj-carousel')).to_be_in_viewport()
    page.close()
    if record:
        page.video.path().replace(OUT / f'{width}.webm')
    assert not issues, issues
    result = dict(width=width, height=height, lang='en' if en else 'id', **motion)
    print('PASS', result, flush=True)
    return result


if __name__ == '__main__':
    OUT.mkdir(exist_ok=True, parents=True)
    recording = '--record' in sys.argv
    with sync_playwright() as pw:
        chrome = pw.chromium.launch(channel=os.getenv('CHROME_CHANNEL', 'chrome'))
        sizes = [(1280, 800), (390, 844)] if recording else SIZES
        results = [exercise(chrome, w, h, recording) for w, h in sizes]
        chrome.close()
        (OUT / ('videos.json' if recording else 'sizes.json')).write_text(json.dumps(results, indent=2))
