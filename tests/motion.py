"""Capture matched animation end states without opening any external links."""
from concurrent.futures import ThreadPoolExecutor
import json
import sys
from intro import dismiss_intro
from playwright.sync_api import sync_playwright
from visual import OUT, URLS, SIZES


def sample(which, width, height):
    folder = OUT / which
    folder.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome")
        page = browser.new_page(viewport=dict(width=width,height=height))
        assert page.goto(URLS[which], wait_until="domcontentloaded").ok
        dismiss_intro(page)
        page.locator(".hero-cutout").wait_for(state="attached")
        page.evaluate("document.fonts.ready")
        page.wait_for_timeout(1200)
        page.mouse.move(int(width*.9), int(height*.35))
        page.wait_for_timeout(1750)
        states = {}
        def sample_styles(selector, properties):
            return page.locator(selector).first.evaluate(
                "(el,keys)=>Object.fromEntries(keys.map(k=>[k,getComputedStyle(el)[k]]))", properties)
        states["icons"] = sample_styles(".hero-marks", ["translate"])
        states["portrait"] = sample_styles(".hero-tilt", ["transform"])
        states["book"] = sample_styles(".leaf", ["transition"])
        states["entrance"] = sample_styles(".hero-copy", ["animation"])
        page.screenshot(path=folder/f"{width}-pointer.png")
        page.evaluate("scrollTo({top:240,behavior:'instant'})")
        page.wait_for_timeout(1100)
        states["parallax"] = [sample_styles(s,["transform"]) for s in
                              (".hero-card",".hero-stage",".hero-marks")]
        states["navbar"] = sample_styles(".navbar", ["width","top","transition"])
        page.screenshot(path=folder/f"{width}-scroll.png")
        if width>860:
            page.locator(".navbar-avatar").hover()
            page.wait_for_timeout(600)
            states["hover"] = sample_styles(".navbar", ["width","top"])
            assert float(states["hover"]["width"][:-2]) > float(states["navbar"]["width"][:-2])
            page.mouse.move(0,0)
        page.locator("#projects").evaluate("el=>el.scrollIntoView({behavior:'instant'})")
        page.wait_for_timeout(1250)
        states["reveal"] = sample_styles(".proj-carousel", ["transition","opacity"])
        states["slide"] = sample_styles(".proj-track", ["transition"])
        page.locator(".proj-btn").last.evaluate("btn=>btn.click()")
        page.wait_for_timeout(800)
        states["slideEnd"] = sample_styles(".proj-track", ["transform"])
        assert page.locator(".proj-count").inner_text().startswith('2')
        page.locator(".proj-slide").nth(1).locator("img").evaluate("el=>el.decode()")
        page.screenshot(path=folder/f"{width}-second.png")
        (folder/f"{width}-motion.json").write_text(json.dumps(states,indent=2))
        print(which, width, "motion", flush=True)
        browser.close()


if __name__ == "__main__":
    with ThreadPoolExecutor(max_workers=2) as pool:
        tasks = [pool.submit(sample, name, w, h) for name in sys.argv[1:]
                 for w,h in SIZES if w in (390,1440)]
        for job in tasks:
            job.result()
