"""Verify the visible role, metadata, work details, UI languages, skills and downloaded CV."""
from pathlib import Path
from playwright.sync_api import expect, sync_playwright
from origin_return import BASE, SIZES
import re
import sys

ROLE = 'Junior Backend Developer'
CV = next(Path('public/images/cv').glob('*.pdf')).read_bytes()
OUT = Path('.taste-skill/revision/profile')
OUT.mkdir(parents=True,exist_ok=True)

def exercise(browser,w,h):
    touch = w <= 768
    page = browser.new_page(viewport=dict(width=w,height=h),has_touch=touch,is_mobile=touch,reduced_motion='reduce')
    page.set_default_timeout(6500)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(BASE+'/#home')
    page.locator('.hero-role').wait_for()
    def activate(el):
        el.tap() if touch else el.click()
    for en in (False,True):
        expect(page.locator('html')).to_have_attribute('lang','en' if en else 'id')
        expect(page.locator('.hero-role')).to_have_text(ROLE)
        expect(page.locator('.footer-identity')).to_contain_text(ROLE)
        about=page.locator('#about')
        expect(about).to_contain_text(ROLE)
        for selector in ['meta[name=description]','meta[property="og:title"]','meta[property="og:description"]','meta[name="twitter:title"]']:
            expect(page.locator(selector)).to_have_attribute('content',re.compile(ROLE))
        assert ROLE in page.title()
        assert not re.search(r'node\.js|ubuntu|linux|nginx',page.locator('#skills').text_content(),re.I)
        assert page.locator('#skills .skills-item').count()==14
        expect(page.locator('#experience-taat .work-role')).to_have_text('Web Developer & IT Educator (Intern)' if en else 'Web Developer & IT Educator (Magang)')
        expect(page.locator('#experience-afbenesia .work-role')).to_have_text('Software Development Intern')
        expect(page.locator('#experience-afbenesia .work-summary')).to_contain_text('CRUD')
        expect(page.locator('#experience-taat .work-details')).to_contain_text('RBAC')
        expect(page.locator('.school-scale')).to_contain_text('1,200 students and 50 teachers' if en else '1.200 siswa dan 50 guru')
        for section in ('#home', '#footer'):
            expect(page.locator(section + ' [aria-label="GitHub"]')).to_have_attribute('href', 'https://github.com/abisuryoN')
            expect(page.locator(section + ' [aria-label="LinkedIn"]')).to_have_attribute('href', 'https://www.linkedin.com/in/abisuryonegoro/')
        if en:
            expect(page.locator('.expertise strong')).to_have_text([
                'Backend Development', 'CRUD Operations', 'Database Management',
                'Role-Based Access Control (RBAC)', 'Functional Testing', 'Debugging',
            ])
        expect(page.locator('#experience-ras .work-role')).to_have_text('Web Developer (Project-based)' if en else 'Web Developer (Berbasis Proyek)')
        with page.expect_download() as event:
            activate(page.locator('.hero-cv'))
        downloaded=event.value
        assert downloaded.suggested_filename.endswith('.pdf') and downloaded.path().read_bytes()==CV
        for card in page.locator('.milestone').all():
            btn=card.locator('button[aria-controls]')
            btn.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
            activate(btn)
            details=card.locator('.work-details')
            expect(details).to_be_visible()
            box=details.bounding_box()
            btnbox=btn.bounding_box()
            link=card.locator('.work-links a').bounding_box()
            if w<=710:
                assert details.locator('li:visible').count() in (2,3)
                assert box['y']>=btnbox['y']+btnbox['height']-1 and box['y']+box['height']<=link['y']+1,(box,btnbox,link)
                assert details.locator('ul').evaluate('el=>el.clientWidth>=el.scrollWidth-1')
            else:
                expect(details.locator('p')).to_be_visible()
                assert abs(btnbox['y']-link['y'])<1 and box['y']>link['y']
            activate(btn)
            expect(details).to_be_hidden()
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        if not en:
            page.locator('.skills-grid').screenshot(path=OUT/f'skills-{w}.png')
            if touch:
                activate(page.locator('.dock a[href="#projects"]'))
                expect(page.locator('#projects')).to_be_in_viewport()
                activate(page.locator('.dock-lang'))
            else:
                page.locator('.navbar-avatar-link').focus()
                page.locator('.lang-btn').press('Enter')
    assert not errors,errors
    page.close()
    print('PASS',w,'profile, languages, CV, details, skills',flush=True)

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel='chrome')
        for width in (tuple(map(int,sys.argv[1:])) or SIZES):
            exercise(browser,width,SIZES[width])
        browser.close()
