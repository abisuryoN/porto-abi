"""Visual and interaction checks for every case study at ten viewport widths."""
import re
import sys
from playwright.sync_api import expect, sync_playwright

BASE = 'http://127.0.0.1:5173'
SLUGS = ('taat', 'ras', 'followcheck', 'lms', 'afbenesia', 'profil-ras')
WIDTHS = tuple(map(int, sys.argv[1:])) if len(sys.argv) > 1 else (320, 360, 375, 390, 414, 430, 768, 1024, 1440, 1920)


def grid_shape(page, selector):
    return page.locator(selector).evaluate("""el => ({
      cols: getComputedStyle(el).gridTemplateColumns.split(' ').length,
      rows: new Set([...el.children].map(child => child.offsetTop)).size,
      count: el.children.length,
    })""")


def reveal_all(page):
    page.evaluate("""async () => {
      const step = Math.max(500, innerHeight * .8)
      for (let y = 0; y < document.body.scrollHeight; y += step) {
        scrollTo({top:y,behavior:'instant'})
        await new Promise(resolve => setTimeout(resolve, 28))
      }
      scrollTo({top:0,behavior:'instant'})
    }""")
    page.wait_for_timeout(350)


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome')
    for width in WIDTHS:
        page = browser.new_page(viewport={'width': width, 'height': 844 if width < 800 else 900})
        errors = []
        page.on('pageerror', lambda err: errors.append(str(err)))
        for slug in SLUGS:
            assert page.goto(f'{BASE}/projects/{slug}/', wait_until='domcontentloaded').ok
            page.locator('.case h1').wait_for()
            assert page.locator('.case-wave').count() == 3, slug
            assert page.locator('.case img, .case figure, .footer-stamp').count() == 0, slug
            assert page.locator('.case-intro-grid .case-card').count() == 6, slug
            assert page.locator('.case-deep .case-card').count() == 4, slug
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), (width, slug)
            if width <= 700:
                assert grid_shape(page, '.case-intro-grid') == {'cols': 3, 'rows': 2, 'count': 6}, (width, slug, grid_shape(page, '.case-intro-grid'))
                assert grid_shape(page, '.case-deep') == {'cols': 2, 'rows': 2, 'count': 4}, (width, slug, grid_shape(page, '.case-deep'))
                assert grid_shape(page, '.case-closing-grid') == {'cols': 2, 'rows': 1, 'count': 2}, (width, slug, grid_shape(page, '.case-closing-grid'))
                features = grid_shape(page, '.case-features')
                assert features['cols'] == (3 if features['count'] == 3 else 2), (width, slug, features)
                if slug == 'followcheck':
                    assert grid_shape(page, '.case-storage') == {'cols': 3, 'rows': 1, 'count': 3}
                toggle = page.locator('.case-intro-grid .case-expand-toggle').first
                toggle.click()
                assert toggle.get_attribute('aria-expanded') == 'true'
                toggle.click()
                assert toggle.get_attribute('aria-expanded') == 'false'
            if slug in ('taat', 'ras', 'lms', 'afbenesia'):
                assert page.locator('.case-erd-tools').count() == 0
                diagram = page.locator('.case-erd svg:visible')
                assert diagram.count() == 1
                first = diagram.locator('.case-erd-node').first
                first.hover()
                expect(first).to_have_class(re.compile('is-active'))
                assert diagram.locator('.case-erd-edge.is-connected').count() > 0
                first.click()
                expect(first).to_have_class(re.compile('is-active'))
                assert diagram.evaluate('el => el.getBoundingClientRect().width <= el.parentElement.getBoundingClientRect().width + 1')
                assert page.locator('.case-erd').evaluate('el => el.scrollWidth <= el.clientWidth + 1')
            if slug in ('taat', 'ras', 'lms', 'afbenesia'):
                reveal_all(page)
                page.screenshot(path=f'/tmp/case-adaptive-{slug}-{width}.png', full_page=True)
            assert not errors, (width, slug, errors)
            print('PASS', width, slug, flush=True)
        page.close()
    browser.close()
