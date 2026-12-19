"""Exercise the Vite client-rendered deep link from a translated case study."""
from intro import dismiss_intro
from playwright.sync_api import sync_playwright,expect
import os

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome")
    base=os.getenv("VISUAL_URL","http://127.0.0.1:5173").rstrip("/")
    for width in [390,1440]:
        page=browser.new_page(viewport={"width":width,"height":900})
        page.set_default_timeout(6000)
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.on("console",lambda m:errors.append(m.text) if m.type=="error" else None)
        assert page.goto(base+'/').ok
        dismiss_intro(page)
        expect(page.locator('.hero-h1')).to_have_text("Abi Suryo Negoro")
        page.locator('.hero-actions .btn').click()
        expect(page.locator('.proj-carousel')).to_be_in_viewport()
        for _ in range(3):
            page.locator('.proj-carousel').press("ArrowRight")
        page.locator('.proj-slide[aria-hidden=false] .proj-demo').click()
        expect(page).to_have_url(base+'/projects/lms/')
        expect(page.locator('.case h1')).to_have_text("LMS SMAN 1")
        page.locator('.dock-lang' if width==390 else '.lang-btn').click()
        expect(page).to_have_url(base+'/en/projects/lms/')
        page.locator('a[href="/en/#projects"]:visible').first.click()
        expect(page.locator('.proj-carousel')).to_be_in_viewport()
        expect(page.locator('.hero-role')).to_have_text('Junior Backend Developer')
        page.evaluate("document.fonts.ready")
        page.wait_for_timeout(800)
        print(width,page.url,page.evaluate("window.scrollY"),'errors',errors[:2],flush=True)
        expect(page.locator('.proj-carousel')).to_be_in_viewport()
        assert not errors
    browser.close()
