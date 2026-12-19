"""Keep language and return context through the new case layout."""
import os
from intro import dismiss_intro
from playwright.sync_api import expect, sync_playwright

BASE = os.getenv('PORTFOLIO_URL', 'http://127.0.0.1:4173')
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome')
    page = browser.new_page(viewport={'width': 1440, 'height': 900})
    errors = []
    # Inspect the actual browser animation, including the returning title.
    page.add_init_script("""addEventListener('pagereveal', e => {
        if (!e.viewTransition) return
        e.viewTransition.ready.then(() => {
            window.sharedTitle = document.getAnimations().some(
                a => a.effect?.pseudoElement?.includes('portfolio-title'))
        }).catch(() => {})
    })""")
    def check_transition():
        if page.evaluate("CSS.supports('view-transition-name: portfolio-title') && 'onpagereveal' in window"):
            page.wait_for_timeout(540)
            assert page.evaluate('!!window.sharedTitle'), page.url
        expect(page.locator('.intro')).to_have_count(0)
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.goto(BASE + '/', wait_until='domcontentloaded')
    dismiss_intro(page)
    page.locator('#experience-taat a.text-link').click()
    expect(page.locator('.case-back')).to_contain_text('Kembali ke pengalaman kerja')
    page.locator('.lang-btn').click()
    expect(page.locator('.case-back')).to_contain_text('Back to experience')
    expect(page.locator('.case-back')).to_have_attribute('href', '/en/#experience-taat')
    page.locator('.case-back').click()
    assert page.url == BASE + '/en/'
    page.locator('#experience-taat').wait_for()
    page.locator('#projects').scroll_into_view_if_needed()
    for _ in range(4):
        page.locator('.proj-btn').last.click()
    expect(page.locator('.proj-count')).to_contain_text('5')
    page.locator('.proj-slide:not([aria-hidden="true"]) a[href*="/projects/"]').first.click()
    expect(page.locator('.case-back')).to_contain_text('Back to projects')
    check_transition()
    page.locator('.case-back').click()
    assert page.url == BASE + '/en/'
    expect(page.locator('.proj-count')).to_contain_text('5')
    check_transition()
    assert not errors, errors
    page.close()
    reduced = browser.new_page(viewport={'width': 390, 'height': 844}, reduced_motion='reduce')
    reduced.goto(BASE + '/projects/taat/', wait_until='domcontentloaded')
    assert reduced.evaluate('matchMedia("(prefers-reduced-motion: reduce)").matches')
    assert reduced.evaluate('document.documentElement.scrollWidth <= innerWidth + 1')
    reduced.close()
    browser.close()
print('PASS bilingual context and reduced motion')
