"""Run against npm run preview. No external interactions or form submissions."""
import json
import os
import re
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import urlsplit, unquote
from intro import dismiss_intro
from playwright.sync_api import sync_playwright, expect

BASE = os.getenv("PORTFOLIO_URL", "http://127.0.0.1:4173")
ART = Path(".taste-skill/refinement/qa")
ART.mkdir(exist_ok=True, parents=True)
SIZES = [(360, 740), (390, 844), (768, 1024), (1024, 768), (1440, 960), (1920, 1080)]



def check_page(p):
    p.wait_for_load_state("load")
    p.evaluate("document.fonts.ready")
    p.evaluate("""async () => {
      await Promise.all(Array.from(document.images, img => {
        img.loading='eager'
        return img.decode()
      }))
    }""")
    assert p.locator("h1").count() == 1
    assert p.locator('link[rel="alternate"]').count() == 3
    assert p.locator('script[type="application/ld+json"]').count() == 1
    assert p.locator("html").get_attribute("lang") == ("en" if p.url.startswith(BASE+"/en/") else "id")
    assert p.locator("h1").bounding_box()["x"] >= 10
    assert p.locator('link[rel="canonical"]').get_attribute("href") == p.url.split('#')[0].replace(BASE, "https://www.abisuryo.web.id")
    assert p.evaluate("document.documentElement.scrollWidth <= innerWidth"), p.url
    bad = p.evaluate("""Array.from(document.querySelectorAll('a[href^="#"]')).filter(a=>!document.getElementById(a.hash.slice(1))).map(a=>a.href)""")
    assert not bad, bad
    assert p.locator("a[target=_blank]:not([rel~=noreferrer])").count() == 0
    for href in p.locator("a").evaluate_all("els=>els.map(a=>a.href)"):
        if href.startswith(BASE):
            path = Path("dist") / unquote(urlsplit(href).path).lstrip("/")
            assert (path / "index.html" if path.is_dir() else path).is_file(), path


def capture(p, w, name, element):
    if w not in (390, 1440):
        return
    element.evaluate("s => s.scrollIntoView({behavior:'instant', block:'start'})")
    p.wait_for_timeout(180)
    box = element.bounding_box()
    y = max(0, round(box["y"] + p.evaluate("scrollY")))
    p.screenshot(path=ART / f"{w}-{name}.jpg", quality=89, full_page=True,
                 clip=dict(x=0, y=y, width=w, height=int(box["height"])))


def visit_home(p, w):
    response = p.goto(BASE + "/")
    dismiss_intro(p)
    assert "frame-ancestors 'none'" in response.headers["content-security-policy"]
    mobile = w <= 860
    nav = ".dock-item" if mobile else ".navbar-link"
    language = p.locator(".dock-lang" if mobile else ".lang-btn")
    expect(p.locator(".proj-slide")).to_have_count(6)
    expect(p.locator("#home .social-link")).to_have_count(4)
    expect(p.locator("#lab")).to_have_count(0)
    assert p.locator("main > section[id]").evaluate_all("els=>els.slice(0,4).map(el=>el.id)") == ["home", "about", "experience", "projects"]
    expect(p.locator(".expertise li")).to_have_count(6)
    expect(p.locator("#skills + #certifications .cert-card")).to_have_count(4)
    expect(p.locator("#cta a[href^='mailto:']")).to_have_count(1)
    expect(p.locator("#cta a[href^='https://wa.me/']")).to_have_count(1)
    expect(p.locator("#teaching img")).to_have_count(0)
    check_page(p)
    expect(p.locator(nav+'[href="#home"]')).to_have_attribute("aria-current","location")
    p.keyboard.press("Tab")
    expect(p.locator(".skip")).to_be_focused()
    p.mouse.move(83, 90)
    expect(p.locator(".hero-marks")).to_have_attribute("style", re.compile("translate:"))
    with p.expect_download() as download:
        p.locator("#home a[download]").click()
    assert download.value.path().read_bytes().startswith(b"%PDF")
    p.locator("#home .btn").click()
    expect(p.locator(nav+'[href="#projects"]')).to_have_attribute('aria-current','location')
    expect(p.locator(".navbar")).to_have_attribute("data-folded","true")
    slider = p.locator(".proj-carousel")
    expect(slider).to_have_attribute("data-reveal-loaded","true")
    assert p.locator(".proj-track").evaluate("s=>getComputedStyle(s).transitionDuration") == "0.62s"
    expect(p.locator(".proj-btn").first).to_be_disabled()
    slider.press("ArrowRight")
    expect(p.locator(".proj-count")).to_have_text("2 dari 6")
    slider.press("ArrowLeft")
    for index in range(6):
        if index:
            p.locator(".proj-btn").last.click()
        slide = p.locator('.proj-slide[aria-hidden=false]')
        expect(slide).to_have_count(1)
        expect(slide.locator(".project-external")).to_have_count(1)
        expect(p.locator(".proj-slide[inert]")).to_have_count(5)
        expect(p.locator(".proj-count")).to_have_text(f"{index+1} dari 6")
        if index == 3:
            expect(slide.locator("h3")).to_have_text("LMS SMAN 1")
            expect(slide.locator(".project-external")).to_contain_text("GitHub")
        if index == 4:
            expect(slide.locator("h3")).to_have_text("Ruang Instruktur — Afbenesia")
            expect(slide.locator(".project-external")).to_contain_text("terbatas")
        p.wait_for_timeout(660)
        assert abs(slide.bounding_box()['x']-slider.bounding_box()['x'])<1
    expect(p.locator(".proj-btn").last).to_be_disabled()
    p.locator(".expertise summary").click()
    expect(p.locator(".expertise li").first).to_be_visible()
    p.locator(".expertise summary").click()
    if mobile:
        turn = p.locator(".mb-controls button").last
        if turn.is_enabled():
            p.locator(".mb-book").press("ArrowRight")
            expect(p.locator(".mb-controls .book-count")).to_contain_text("02 /")
        p.locator('.dock-item[href="#teaching"]').click()
        expect(p.locator('.dock-item[href="#teaching"]')).to_have_attribute("aria-current","location")
    else:
        p.locator(".letter-index-item").first.focus()
        expect(p.locator(".letter-para.is-on")).to_have_count(1)
        avatar = p.locator(".navbar-avatar-link")
        avatar.press("Enter")
        expect(p.locator("#more-links")).to_be_visible()
        p.keyboard.press("Escape")
        expect(avatar).to_be_focused()
        avatar.click()
        p.locator('#more-links [href="#teaching"]').click()
        expect(p.locator("#more-links")).to_be_hidden()
    cover = p.locator("#teaching .cover-open")
    expect(cover).to_be_in_viewport()
    cover.click()
    section, book = p.locator("#teaching"),p.locator(".book")
    expect(book).to_have_attribute("data-open","true")
    expect(section).to_be_focused()
    expect(book.locator(".leaf[data-flipped=true]")).to_have_count(1)
    p.wait_for_timeout(1050)
    expect(section.locator(".book-count")).to_have_text("01 / 21")
    expect(book.locator('.leaf-face[aria-hidden="false"] img')).to_have_count(2)
    assert book.locator('img').count() <= 8
    check_page(p)
    capture(p,w,"open-book",section)
    photo = book.locator("img").first
    photo.press("Enter")
    expect(p.locator("dialog")).to_be_visible()
    p.locator(".lb-btn").last.click()
    expect(p.locator(".lb-zoom")).to_have_text("150%")
    p.keyboard.press("Escape")
    expect(p.locator("dialog")).to_have_count(0)
    expect(photo).to_be_focused()
    photo.evaluate("el=>el.scrollIntoView({block:'center',behavior:'instant'})")
    box = photo.bounding_box()
    p.mouse.click(box["x"]+box["width"]/2,box["y"]+box["height"]/2)
    expect(p.locator("dialog")).to_be_visible()
    p.locator(".lb-close").click()
    section.press("ArrowRight")
    expect(section.locator(".book-count")).to_have_text("02 / 21")
    assert book.locator(".leaf").nth(1).evaluate("el=>getComputedStyle(el).transitionDuration") == "0.82s"
    p.wait_for_timeout(970)
    expect(book.locator('.leaf-face[aria-hidden="false"] img').first).to_have_attribute(
        "src","/images/teaching/album/03.webp")
    section.press("Home")
    expect(book).to_have_attribute("data-open","false")
    p.wait_for_timeout(1060)
    p.emulate_media(reduced_motion="reduce")
    section.press("ArrowRight")
    expect(book).to_have_attribute("data-open","true")
    assert book.locator(".leaf").first.evaluate("el=>getComputedStyle(el).transitionDuration") == "0s"
    assert p.evaluate("getComputedStyle(document.documentElement).scrollBehavior") == "auto"
    p.wait_for_timeout(850)
    section.press("ArrowLeft")
    expect(book).to_have_attribute("data-open","false")
    p.evaluate("window.scrollTo({top:document.body.scrollHeight,behavior:'instant'})")
    if mobile:
        expect(p.locator('.dock-item[href="#cta"]')).to_have_attribute("aria-current","location")
    language.press("Enter")
    expect(p.locator("html")).to_have_attribute("lang","en")
    expect(p.locator("#home .btn")).to_have_text("Explore Projects")
    expect(p.locator(".proj-count")).to_have_text("6 of 6")
    check_page(p)
    p.go_back()
    expect(p.locator("html")).to_have_attribute("lang","id")
    p.go_forward()
    expect(p.locator("html")).to_have_attribute("lang","en")
    for _ in range(5):
        slider.press("ArrowLeft")
    p.locator(".proj-demo").first.click()
    expect(p.locator(".case")).to_be_visible()
    language.click()
    expect(p).to_have_url(BASE+"/projects/taat/")
    check_page(p)
    p.locator(nav+'[href="/#projects"]').click()
    expect(p).to_have_url(BASE+"/#projects")
    expect(slider).to_be_in_viewport()



def check_size(size):
    w,h = size
    issues = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel=os.getenv("CHROME_CHANNEL", "chrome"))
        print("Testing", w, flush=True)
        p = browser.new_page(viewport=dict(width=w, height=h), has_touch=w<=768)
        p.set_default_timeout(6500)
        p.on("pageerror",lambda e: issues.append(str(e)))
        p.on("console",lambda m: issues.append(m.text) if m.type=="error" else None)
        p.on("response",lambda r: issues.append(str(r.status)+" "+r.url) if r.status>=400 else None)
        p.on("requestfailed",lambda r: issues.append(str(r.failure)+" "+r.url) if r.failure!="net::ERR_ABORTED" else None)
        try:
            visit_home(p,w)
        except Exception:
            print(issues[:4],flush=True)
            p.screenshot(path=ART/f"{w}-failure.png")
            raise
        paths = p.locator(".proj-demo").evaluate_all("as=>as.map(a=>a.pathname)")
        for path in paths:
            for prefix in ("","/en"):
                assert p.goto(BASE+prefix+path).ok
                check_page(p)
                expect(p.locator(".case-body .case-chapter")).to_have_count(4)
                expect(p.locator(".case-navigation a")).to_have_count(2)
                expect(p.locator(".case-diagram")).to_have_count(1)
                assert p.locator(".case-erd").count() == (0 if "profil-ras" in path or "followcheck" in path else 1)
                if not prefix:
                    capture(p,w,path.split("/")[-2],p.locator(".case"))
        version = browser.version
        browser.close()
        assert not issues,issues[:6]
        return dict(width=w, height=h, browser=version, routes=2+2*len(paths), console_and_network_errors=issues)


if __name__ == "__main__":
    with ThreadPoolExecutor(max_workers=2) as pool:
        results = list(pool.map(check_size, SIZES))
    (ART/"browser.json").write_text(json.dumps(dict(results=results),indent=2))
    print("PASS", len(results), "viewports", results[0]["browser"])
