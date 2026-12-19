"""Compare the public site, a separately built 647bd23, and local Vite."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import json
import os
import sys
from intro import dismiss_intro
from playwright.sync_api import sync_playwright

OUT = Path(".taste-skill/restore")
URLS = {"production":"https://www.abisuryo.web.id/", "checkpoint":"http://127.0.0.1:4287/",
        "revision":os.getenv("VISUAL_URL","http://127.0.0.1:5173/")}
SIZES = [(360,740),(390,844),(768,1024),(1024,768),(1440,960),(1920,1080)]
SELECTORS = """.navbar .navbar-avatar .navbar-link .navbar-cv .dock .dock-item .hero .hero-card .hero-h1
.hero-role .hero-sentence .hero-notes .hero-stack .hero-actions .hero-cv .hero-foot .hero-stage
.hero-cutout .hero-caption .hero-mark .section-wave .letter-sheet .mb-book .edu-timeline .skills-grid
.book-head .book .cover-open .projects-head .proj-shot .proj-copy .proj-name .proj-controls .cta-layout
.footer-panel""".split()
MEASURE = """selectors=>Object.fromEntries(selectors.map(s=>{
 const e=document.querySelector(s)
 if (!e) return [s,null]
 const r=e.getBoundingClientRect(), c=getComputedStyle(e), section=e.closest('section,footer')
 return [s,{x:r.x,y:r.y-(section?.getBoundingClientRect().top||0),w:r.width,h:r.height,
 font:c.fontFamily,size:c.fontSize,weight:c.fontWeight,line:c.lineHeight,tracking:c.letterSpacing,
 padding:c.padding,margin:c.margin,color:c.color,bg:c.backgroundColor,radius:c.borderRadius,
 mask:c.maskImage,transition:c.transitionDuration,animation:c.animationName}]
}))"""
def visit(which,w,h):
    folder = OUT/which
    folder.mkdir(parents=True,exist_ok=True)
    errors=[]
    with sync_playwright() as pw:
        b=pw.chromium.launch(channel="chrome")
        p=b.new_page(viewport=dict(width=w,height=h))
        p.on("pageerror",lambda err:errors.append(str(err)))
        p.on("requestfailed",lambda r:errors.append([r.url,r.failure]))
        if which=="production" and w==1440:
            def font(r):
                if r.url.startswith(("https://fonts.googleapis.com/","https://fonts.gstatic.com/")) and r.ok:
                    path = "original-fonts.css" if r.url.startswith("https://fonts.googleapis.com/") else r.url.rsplit("/",1)[-1]
                    (folder/path).write_bytes(r.body())
            p.on("response",font)
        p.set_default_timeout(35000)
        res=p.goto(URLS[which],wait_until="domcontentloaded")
        dismiss_intro(p)
        assert res.ok
        p.locator(".hero-cutout").wait_for(state="attached")
        p.evaluate("document.fonts.ready")
        p.evaluate("document.querySelector('.hero-cutout').decode()")
        p.wait_for_timeout(1300)
        stats=p.evaluate(MEASURE,SELECTORS)
        stats["width"]=p.evaluate("document.documentElement.scrollWidth")
        stats["assets"]=p.evaluate("Array.from(document.scripts, s=>s.src).filter(Boolean)")
        stats["fonts"]=p.evaluate("Array.from(document.fonts).filter(f=>f.status==='loaded').map(f=>[f.family,f.weight,f.style])")
        stats["icons"]=p.evaluate("Array.from(document.querySelectorAll('.hero-mark'),m=>[m.offsetLeft,m.offsetTop,m.offsetWidth,getComputedStyle(m).color])")
        stats["wave"]=p.locator(".section-wave path").first.get_attribute("d")
        p.screenshot(path=folder/f"{w}-fold.png")
        if w in (390,1440):
            for el in p.locator("main > section[id],footer").all():
                name=el.get_attribute("id")
                el.evaluate("e=>e.scrollIntoView({behavior:'instant',block:'start'})")
                p.wait_for_timeout(1150)
                if name=="projects":
                    p.locator(".proj-shot img").first.evaluate("img=>img.decode()")
                r=el.bounding_box()
                p.screenshot(full_page=True,clip=dict(x=0,y=round(r["y"]+p.evaluate("scrollY")),width=w,height=int(r['height'])),path=folder/f"{w}-{name}.jpg",quality=92)
                if name=="projects":
                    stats["track"]=p.locator(".proj-track").evaluate("el=>getComputedStyle(el).transition")
                    stats["folded"]=p.locator(".navbar").get_attribute("data-folded")
        stats["errors"]=errors
        (folder/f"{w}.json").write_text(json.dumps(stats,indent=2))
        print(which,w,stats[".hero-h1"]["size"],stats[".hero-cutout"]["h"],errors,flush=True)
        b.close()

if __name__=="__main__":
    with ThreadPoolExecutor(max_workers=3) as pool:
        tasks=[pool.submit(visit,which,w,h) for which in sys.argv[1:] for w,h in SIZES]
        for item in tasks:
            item.result()
