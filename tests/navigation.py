"""Focused browser checks for contextual case-study navigation."""
from intro import dismiss_intro
from playwright.sync_api import sync_playwright
from playwright.sync_api import expect
import os

BASE = os.getenv('PORTFOLIO_URL', 'http://127.0.0.1:4173')


def exercise(page, width):
    errors = []
    stage = ['initial']
    page.on('pageerror', lambda err: errors.append((stage[0], str(err))))
    page.goto(BASE + '/', wait_until='domcontentloaded')
    dismiss_intro(page)
    page.locator('#projects').wait_for()
    for i in range(0 if os.getenv('NAV_EXTRA_ONLY') else 10):
        stage[0] = f'cycle-{i}'
        print('cycle', width, i, flush=True)
        source = ['taat', 'afbenesia', 'ras'][i % 3] if i % 2 else None
        if source:
            locator = page.locator('#experience-' + source)
            locator.scroll_into_view_if_needed()
            locator.locator('a.text-link').click()
            assert page.locator('.case').get_attribute('data-project') == source
            back = page.locator('.case-back')
            expect(back).to_contain_text('Kembali ke pengalaman kerja')
            assert page.evaluate('history.state?.portfolioOrigin?.projectId')
            saved_scroll = page.evaluate('history.state.portfolioOrigin.scrollY')
            assert back.get_attribute('href').endswith('#experience-' + source)
            back.click()
            page.locator('#experience-' + source).wait_for()
            assert abs(page.evaluate('scrollY') - saved_scroll) < 100, ('experience', source, saved_scroll, page.evaluate('scrollY'))
        else:
            project_index = i % 6
            page.locator('#projects').scroll_into_view_if_needed()
            # Use the real carousel buttons so React and the DOM agree.
            current = int(page.locator('.proj-count').inner_text().split()[0]) - 1
            for _ in range(abs(project_index - current)):
                page.locator('.proj-btn').last.click() if project_index > current else page.locator('.proj-btn').first.click()
            page.wait_for_timeout(700)
            slide = page.locator('.proj-slide').nth(project_index)
            slug = slide.get_attribute('id').replace('project-slide-', '')
            slide.locator('a[href*="/projects/"]').first.click()
            assert page.locator('.case').get_attribute('data-project') == slug
            back = page.locator('.case-back')
            expect(back).to_contain_text('Kembali ke proyek')
            assert page.evaluate('history.state?.portfolioOrigin?.projectId')
            saved_scroll = page.evaluate('history.state.portfolioOrigin.scrollY')
            back.click()
            page.locator('#projects').wait_for()
            assert abs(page.evaluate('scrollY') - saved_scroll) < 100, ('project', slug, saved_scroll, page.evaluate('scrollY'))
            assert page.locator('.proj-count').inner_text().startswith(str(project_index + 1))
        page.wait_for_timeout(150)
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1')
    stage[0] = 'browser-back-forward'
    page.locator('#projects').scroll_into_view_if_needed()
    first = page.locator('.proj-slide:not([aria-hidden="true"])')
    slug = first.get_attribute('id').replace('project-slide-', '')
    first.locator('a[href*="/projects/"]').first.click()
    expect(page.locator(".case")).to_have_attribute("data-project", slug)
    page.wait_for_load_state("domcontentloaded")
    assert page.evaluate('history.state?.portfolioOrigin?.projectId')
    page.go_back(wait_until='domcontentloaded')
    expect(page.locator('.proj-slide:not([aria-hidden="true"])')).to_have_attribute('id', 'project-slide-' + slug)
    page.go_forward(wait_until='domcontentloaded')
    expect(page.locator('.case')).to_have_attribute('data-project', slug)
    stage[0] = 'case-navigation'
    page.locator('.case-navigation a').last.click()
    expect(page.locator(".case")).not_to_have_attribute("data-project", slug)
    next_slug = page.locator('.case').get_attribute('data-project')
    assert next_slug != slug
    page.go_back(wait_until='domcontentloaded')
    expect(page.locator('.case')).to_have_attribute('data-project', slug)
    page.wait_for_timeout(150)
    page.screenshot(path=f'/tmp/portfolio-navigation-{width}.png')
    stage[0] = 'direct-url'
    page.goto(BASE + '/projects/taat/', wait_until='domcontentloaded')
    expect(page.locator('.case-back')).to_contain_text('Kembali ke proyek')
    assert not errors, errors
    print('PASS', width, '10 navigation cycles', flush=True)


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome')
    for width in (1440, 390):
        page = browser.new_page(viewport={'width': width, 'height': 900 if width > 500 else 844})
        exercise(page, width)
        page.close()
    browser.close()
