"""Browser regression checks for credentials on the production preview."""
import json
import os
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

BASE = os.getenv("PORTFOLIO_URL", "http://127.0.0.1:4173")
SIZES = [(1440, 900), (768, 1024), (320, 568), (360, 740), (375, 812), (390, 844), (414, 896), (430, 932)]
OUT = Path(".taste-skill/certifications/tests")
OUT.mkdir(parents=True, exist_ok=True)


def check_carousel(page, engine, width, height):
    track = page.locator(".cert-grid")
    cards = track.locator(".cert-card")
    dots = page.locator(".cert-dots button")
    track.evaluate("el => el.scrollIntoView({block:'center', behavior:'instant'})")
    assert cards.first.bounding_box()["width"] > cards.nth(1).bounding_box()["width"]
    assert cards.nth(1).bounding_box()["x"] > width * .85
    assert cards.nth(3).bounding_box()["x"] < 0
    # Native touch events exercise pointer capture and mobile scroll arbitration.
    if engine == "chrome":
        cdp = page.context.new_cdp_session(page)
        index = 0
        for direction in (1, -1):
            for _ in range(32 if width == 390 else 4):
                box = track.bounding_box()
                y = round(box["y"] + 90)
                start = round(width / 2)
                cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": start, "y": y}]})
                for step in range(1, 6):
                    x = start - direction * round(width * .43 * step / 5)
                    cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": x, "y": y}]})
                cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
                index = (index + direction) % 4
                expect(dots.nth(index)).to_have_attribute("aria-current", "true")
                box = cards.nth(index).bounding_box()
                assert abs(box["x"] + box["width"] / 2 - width / 2) < 1, box
    if width == 390 and engine == "chrome":
        y = track.bounding_box()["y"] + 80
        for start, end, index in ((185, 60, 1), (185, 310, 0)):
            page.mouse.move(start, y)
            page.mouse.down()
            page.mouse.move(end, y, steps=8)
            page.mouse.up()
            expect(dots.nth(index)).to_have_attribute("aria-current", "true")
    cards.first.press("ArrowLeft")
    expect(dots.last).to_have_attribute("aria-current", "true")
    expect(cards.last).to_be_focused()
    cards.last.press("ArrowRight")
    expect(dots.first).to_have_attribute("aria-current", "true")
    assert cards.first.bounding_box()["width"] > cards.nth(1).bounding_box()["width"]
    assert cards.nth(3).bounding_box()["x"] + cards.nth(3).bounding_box()["width"] > 0
    assert cards.nth(1).bounding_box()["x"] < width
    if width == 390:
        dots.last.click()
        expect(dots.last).to_have_attribute("aria-current", "true")
        for resized in (320, 768, 430, width):
            page.set_viewport_size({"width": resized, "height": height})
            if resized <= 650:
                expect(dots.last).to_have_attribute("aria-current", "true")
                box = cards.last.bounding_box()
                assert abs(box["x"] + box["width"] / 2 - resized / 2) < 1, box
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.locator(".expertise summary").evaluate("el => { el.parentElement.open = true }")
    assert page.locator(".expertise .skills").evaluate("el => getComputedStyle(el).gridTemplateColumns.split(' ').length") == 2
    assert page.locator(".expertise li").evaluate_all("els => els.every(el => el.scrollWidth <= el.clientWidth)")
    page.locator(".expertise summary").evaluate("el => { el.parentElement.open = false }")


def check(browser, engine, width, height):
    touch = width <= 768
    page = browser.new_page(viewport=dict(width=width, height=height), is_mobile=touch, has_touch=touch)
    page.set_default_timeout(7500)
    errors, assets = [], []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda res: errors.append(res.url) if res.status >= 400 else None)
    page.on("request", lambda req: assets.append(req.url) if "/certificates/" in req.url else None)
    page.add_init_script("""window.motions = []
      if (document.startViewTransition) {
        const transition = document.startViewTransition.bind(document)
        document.startViewTransition = (...args) => {
          const vt = transition(...args)
          vt.ready.then(() => motions.push(document.getAnimations().map(a => a.effect?.pseudoElement)))
          return vt
        }
      }""")
    try:
        page.goto(BASE + "/#home")
        page.wait_for_selector("html.with-reveal")
        assert not assets, assets
        if touch:
            page.locator('.quick-links [href="#certifications"]').tap()
        else:
            page.locator(".navbar-avatar-link").press("Enter")
            page.locator('#more-links [href="#certifications"]').press("Enter")
        section = page.locator("#certifications")
        expect(page.locator("#cert-heading")).to_be_in_viewport()
        page.wait_for_timeout(1100)
        assert section.evaluate("""el => el.previousElementSibling.id === "skills" &&
            el.nextElementSibling.nextElementSibling.id === "teaching" """)
        cards = section.locator(".cert-card")
        expect(cards).to_have_count(4)
        if width <= 650:
            check_carousel(page, engine, width, height)
        else:
            assert cards.nth(0).bounding_box()["y"] == cards.nth(1).bounding_box()["y"]
            assert cards.nth(0).bounding_box()["x"] < cards.nth(1).bounding_box()["x"]
        assert all(asset.endswith("-thumb.webp") for asset in assets), assets
        if engine == "chrome":
            section.locator(".cert-grid").evaluate("el => el.scrollIntoView({block:'center', behavior:'instant'})")
            page.screenshot(path=OUT / f"{width}-certificates.png")
        for en in (False, True):
            if en:
                page.emulate_media(reduced_motion="reduce")
                if touch:
                    page.locator(".dock-lang").tap()
                else:
                    page.locator(".lang-btn").press("Enter")
            expect(page.locator("html")).to_have_attribute("lang", "en" if en else "id")
            expect(page.locator("#cert-heading")).to_have_text("Certifications & Training" if en else "Sertifikasi & Pelatihan")
            expect(cards.first.locator("time")).to_have_text("19 December 2026" if en else "19 Desember 2026")
            schema = json.loads(page.locator('script[type="application/ld+json"]').text_content())
            credentials = schema["@graph"][0]["hasCredential"]
            assert len(credentials) == cards.count()
            for i, credential in enumerate(credentials):
                card = cards.nth(i)
                if width <= 650:
                    dot = section.locator(".cert-dots button").nth(i)
                    dot.click()
                    expect(dot).to_have_attribute("aria-current", "true")
                card.evaluate("c => c.scrollIntoView({block:'center', behavior:'instant'})")
                page.wait_for_timeout(780 if width > 650 else 150)
                expect(card).to_contain_text(credential["name"])
                expect(card).to_contain_text(credential["publisher"]["name"])
                expect(card.locator("time")).to_have_attribute("datetime", credential["datePublished"])
                origin = page.evaluate("scrollY")
                before = card.bounding_box()
                page.evaluate("motions.length = 0")
                if i == 1 and touch:
                    card.tap()
                else:
                    card.press("Enter" if i % 2 else "Space")
                dialog = page.get_by_role("dialog", name=credential["name"])
                expect(dialog).to_be_visible()
                close = dialog.locator(".cert-close")
                expect(close).to_be_focused()
                expect(dialog.locator("time")).to_have_text(card.locator("time").inner_text())
                assert page.evaluate("getComputedStyle(document.documentElement).overflowY") == "hidden"
                assert dialog.evaluate("d => d.scrollWidth <= d.clientWidth + 1")
                if not en:
                    page.wait_for_timeout(520)
                if touch and engine == "webkit":
                    # Playwright's mobile WebKit has no mouse wheel.
                    page.keyboard.press("PageDown")
                else:
                    page.mouse.move(2, 2)
                    page.mouse.wheel(0, 300)
                page.wait_for_timeout(80)
                assert abs(origin - page.evaluate("scrollY")) <= 1
                if i == 1:
                    expect(dialog).to_contain_text("signed electronically" if en else "ditandatangani secara elektronik")
                    expect(dialog.locator('a[href^="https://sidebar.jabarprov.go.id/"]')).to_have_count(1)
                else:
                    expect(dialog.locator('a[href^="https:"]')).to_have_count(0)
                controls = dialog.locator("button, a")
                is_pdf = credential["url"].endswith(".pdf")
                if is_pdf:
                    expect(dialog).to_contain_text(credential["identifier"])
                if i == 2:
                    expect(dialog.locator("dd").nth(1)).to_have_text("LinkedIn")
                expect(card.locator("img")).to_have_attribute("loading", "lazy")
                dialog.locator("img").last.evaluate("img => img.decode()")
                asset = dialog.locator('a[href$=".pdf"], a[href$=".png"]')
                label = ("View Original PDF" if en else "Lihat PDF Asli") if is_pdf else ("View Certificate" if en else "Lihat Sertifikat")
                expect(asset).to_contain_text(label)
                path = asset.get_attribute("href")
                response = page.request.get(BASE + path)
                content_type = "application/pdf" if is_pdf else "image/png"
                assert response.ok and response.headers["content-type"].startswith(content_type)
                assert response.body() == Path("public" + path).read_bytes()
                if engine == "chrome" and not en:
                    with page.expect_popup() as opened:
                        asset.click()
                    expect(opened.value).to_have_url(BASE + path)
                    opened.value.close()
                    page.bring_to_front()
                    close.focus()
                page.keyboard.press("Shift+Tab")
                expect(controls.last).to_be_focused()
                page.keyboard.press("Tab")
                expect(close).to_be_focused()
                if i == 0:
                    page.keyboard.press("Escape")
                elif i == 2:
                    page.mouse.click(2, 2)
                else:
                    close.click()
                expect(dialog).to_have_count(0)
                expect(card).to_be_focused()
                if not en:
                    page.wait_for_timeout(520)
                motions = page.evaluate("motions")
                if en:
                    assert not motions, motions
                elif engine == "chrome":
                    assert len(motions) == 2, motions
                    for phase in motions:
                        assert "::view-transition-group(credential)" in phase, phase
                        if "url" in credential:
                            assert "::view-transition-group(credential-preview)" in phase, phase
                assert page.evaluate("getComputedStyle(document.documentElement).overflowY") != "hidden"
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
                after = card.bounding_box()
                assert all(abs(after[key]-before[key]) <= 1 for key in before), (before, after)
        assert not errors, errors
        print("PASS", engine, width, "bilingual, keyboard, focus, return, PDFs, lazy loading", flush=True)
    except Exception:
        page.screenshot(path=OUT / f"{engine}-{width}-failure.png")
        print(engine, width, errors, flush=True)
        raise
    finally:
        page.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        for engine in (os.getenv("ENGINE"),) if os.getenv("ENGINE") else ("chrome", "webkit"):
            browser = pw.chromium.launch(channel="chrome") if engine == "chrome" else pw.webkit.launch()
            for size in SIZES:
                if not os.getenv("TEST_WIDTH") or str(size[0]) in os.getenv("TEST_WIDTH").split(","):
                    check(browser, engine, *size)
            browser.close()
