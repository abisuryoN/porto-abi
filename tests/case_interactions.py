"""Check spotlight, hover lift, ERD selection, and reduced motion."""
from playwright.sync_api import sync_playwright

BASE = 'http://127.0.0.1:5173/projects/afbenesia/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome')
    page = browser.new_page(viewport={'width': 1440, 'height': 900})
    page.goto(BASE, wait_until='domcontentloaded')
    card = page.locator('.case-card--problem')
    card.scroll_into_view_if_needed()
    page.wait_for_timeout(400)
    before = card.bounding_box()['y']
    card.hover(position={'x': 70, 'y': 70})
    page.wait_for_timeout(350)
    after = card.bounding_box()['y']
    assert before - after >= 2.5, (before, after)
    assert card.evaluate('el => getComputedStyle(el).getPropertyValue("--spot-x").trim()')
    diagram = page.locator('.case-erd svg:visible')
    diagram.scroll_into_view_if_needed()
    first = diagram.locator('.case-erd-node').first
    first.click()
    assert first.get_attribute('aria-pressed') == 'true'
    assert diagram.locator('.case-erd-edge.is-connected').count() > 0
    assert page.locator('.case-erd-tools').count() == 0
    assert diagram.evaluate('el => getComputedStyle(el).userSelect') == 'none'
    page.close()
    reduced = browser.new_page(viewport={'width': 390, 'height': 844}, reduced_motion='reduce')
    reduced.goto(BASE, wait_until='domcontentloaded')
    card = reduced.locator('.case-card--problem')
    card.scroll_into_view_if_needed()
    card.hover()
    assert card.evaluate('el => getComputedStyle(el).transform') == 'none'
    mobile_node = reduced.locator('.case-erd svg:visible .case-erd-node').first
    mobile_node.click()
    assert mobile_node.get_attribute('aria-pressed') == 'true'
    assert reduced.evaluate('document.documentElement.scrollWidth <= innerWidth + 1')
    reduced.close()
    browser.close()
print('PASS card spotlight/lift, ERD highlight, reduced motion')
