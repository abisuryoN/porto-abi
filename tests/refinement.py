"""Inspect the three revised sections, saving comparison images outside public/."""
import json
import os
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from intro import dismiss_intro
from playwright.sync_api import expect, sync_playwright
from visual import SIZES

BASE = os.getenv("PORTFOLIO_URL", "http://127.0.0.1:5173")
OUT = Path(".taste-skill/refinement")
OUT.mkdir(exist_ok=True, parents=True)


def capture(page, section, key):
    # Keep the floating navigation out of the section-only images.
    section.evaluate("el=>el.scrollIntoView({behavior:'instant',block:'start'})")
    section.evaluate("""async el => {
        await document.fonts.ready
        await Promise.all(Array.from(el.querySelectorAll('img'), img => {
            img.loading = 'eager'
            return img.decode()
        }))
    }""")
    bars = page.locator(".navbar,.dock")
    bars.evaluate_all("els=>els.forEach(el=>el.style.visibility='hidden')")
    section.screenshot(path=OUT / (key + ".jpg"), quality=91)
    bars.evaluate_all("els=>els.forEach(el=>el.style.visibility='')")


def check(size):
    w,h = size
    print("Testing",w,flush=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome")
        page = browser.new_page(viewport=dict(width=w,height=h), reduced_motion="reduce")
        page.set_default_timeout(6500)
        issues = []
        page.on("pageerror", lambda err: issues.append(str(err)))
        page.on("console", lambda msg: issues.append(msg.text) if msg.type=="error" else None)
        for lang in ("id","en"):
            assert page.goto(BASE + ("/" if lang=="id" else "/en/")).ok
            dismiss_intro(page)
            work = page.locator("#experience")
            book = page.locator("#teaching")
            expect(work.locator(".milestone")).to_have_count(3)
            expect(page.locator("#lab")).to_have_count(0)
            assert page.locator("main > section[id]").evaluate_all("els=>els.slice(0,4).map(el=>el.id)") == ["home", "about", "experience", "projects"]
            expect(book.locator("img")).to_have_count(0)
            expect(book.locator(".leaf")).to_have_count(1)
            expect(book.locator(".book-count")).to_have_text("— / 21")
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            prefix = f"{w}-{lang}-"
            shots = lang=="id" or w in (390,1440)
            if shots:
                capture(page,work,prefix+"experience")
                capture(page,book,prefix+"teaching")
            for summary in work.locator(".work-links button").all():
                summary.press("Enter")
                expect(page.locator("#" + summary.get_attribute("aria-controls"))).to_be_visible()
                expect(summary).to_have_attribute("aria-expanded","true")
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            if shots:
                capture(page,work,prefix+"expanded")
            for button in page.locator("#experience .expand").all():
                button.press("Enter")
                expect(page.locator("dialog")).to_be_visible()
                page.keyboard.press("Escape")
                expect(button).to_be_focused()
            book.locator(".cover-open").scroll_into_view_if_needed()
            book.locator(".cover-open").press("Enter")
            expect(book.locator(".leaf")).to_have_count(22)
            for i in range(1,22):
                expect(book.locator(".book-count")).to_have_text(f"{i:02} / 21")
                visible = book.locator('.leaf-face[aria-hidden="false"] img')
                expected = [f"/images/teaching/album/{n:02}.webp" for n in (2*i-1,2*i) if n<=41]
                assert visible.evaluate_all("els=>els.map(img=>img.getAttribute('src'))")==expected
                assert book.locator("img").count() <= 8
                assert all(visible.evaluate_all("els=>els.map(im=>im.alt.length>10)"))
                visible.evaluate_all("""els=>Promise.all(els.map(img=>{
                    img.loading = 'eager'
                    return img.decode()
                }))""")
                if i in (1,11,21) and shots:
                    capture(page,book,prefix+f"spread-{i}")
                if i == 21:
                    visible.first.press("Enter")
                    expect(page.locator("dialog img")).to_have_attribute("src",expected[0])
                    page.keyboard.press("Escape")
                book.press("ArrowRight")
            expect(book.locator(".book")).to_have_attribute("data-open","false")
            expect(book.locator("img")).to_have_count(0)
            assert not issues, issues[:4]
        print("PASS",w,flush=True)
        browser.close()
        return dict(width=w,languages=["id","en"],spreads=21,photos=41,issues=issues)


if __name__ == "__main__":
    with ThreadPoolExecutor(max_workers=2) as pool:
        results = list(pool.map(check,SIZES))
    (OUT / "checks.json").write_text(json.dumps(results,indent=2))
