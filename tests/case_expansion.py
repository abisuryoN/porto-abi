"""Geometry, click state, wrapping and diagram checks on every case page."""
import json
import os
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

OUT = Path('.taste-skill/revision/cards')
OUT.mkdir(parents=True, exist_ok=True)
BASE = os.getenv('PORTFOLIO_URL', 'http://127.0.0.1:4173')
SIZES = (320, 360, 375, 390, 414, 430, 768, 1024, 1440, 1920)
SLUGS = ('taat', 'ras', 'followcheck', 'lms', 'afbenesia', 'profil-ras')

# Inspect geometry even between clicks. In particular, an expansion must
# not push the second row of a different column down.
CHECK = """async mobile => {
  await document.fonts.ready
  const failures = []
  const assert = (pass, message) => { if (!pass) failures.push(message) }
  const measure = cards => cards.map(c => [c.offsetTop, c.offsetHeight])
  for (const [selector, count] of [['.case-intro-grid',3], ['.case-deep',2]]) {
    const grid = document.querySelector(selector)
    const cards = [...grid.children]
    const before = measure(cards)
    const buttons = [...grid.querySelectorAll('button')]
    if (!mobile) {
      assert(buttons.every(b=>!b.offsetHeight),'unexpected toggle')
      continue
    }
    assert(getComputedStyle(grid).gridTemplateColumns.split(' ').length === count, 'column count')
    for (const b of buttons.concat(buttons.at(-1),buttons[0],buttons[0])) {
      const selected = cards.indexOf(b.closest('.case-card'))
      const opening = b.getAttribute('aria-expanded') === 'false'
      b.click()
      // Read after the browser has delivered ResizeObserver, before the next paint.
      await new Promise(requestAnimationFrame)
      await new Promise(requestAnimationFrame)
      const visible = grid.querySelectorAll('[aria-expanded="true"]')
      assert(visible.length === (opening ? 1 : 0) && (!opening || visible[0] === b), 'accordion')
      const measured = measure(cards)
      for (const [i,[top,h]] of measured.entries()) {
        if (!opening || i !== selected) assert(h === before[i][1], [selector,'stretch',selected,i,before,measured])
        if (!opening || i !== selected + count) assert(Math.abs(top-before[i][0])<=1, [selector,'shift',selected,i,before,measured])
        if (i>=count) assert(top>=measured[i-count][0]+measured[i-count][1]+8, [selector,'overlap',before,measured])
      }
      const p = b.previousElementSibling
      if (opening) assert(p.scrollHeight<=p.clientHeight+1, [selector,'hidden text',selected,p.innerText])
    }
  }
  for(const node of document.querySelectorAll('.case-intro-grid :is(h3,p,li,button), .case-deep :is(h3,p),.case-closing-grid :is(p,h2)')) {
    if(node.scrollWidth>node.clientWidth+1) failures.push(['overflow',node.scrollWidth-node.clientWidth,node.innerText])
  }
  assert(document.documentElement.scrollWidth<=innerWidth+1,'overflow page')
  const diagram = [...document.querySelectorAll('.case-erd svg')].find(s=>s.getBoundingClientRect().width>0)
  if(diagram){
    const node=diagram.querySelector('.case-erd-node')
    node.dispatchEvent(new MouseEvent('click',{bubbles:true}))
    await new Promise(requestAnimationFrame)
    assert(node.getAttribute('aria-pressed')==='true' && !!diagram.querySelector('.is-connected'),'diagram')
  }
  return failures
}"""

if __name__ == '__main__':
    with sync_playwright() as pw:
        engine = os.getenv('ENGINE','chrome')
        browser = pw.chromium.launch(channel='chrome') if engine=='chrome' else pw.webkit.launch()
        for w in (tuple(map(int,sys.argv[1:])) or SIZES):
            mobile = w <= 700
            errors = {}
            page = browser.new_page(viewport=dict(width=w,height=844 if mobile else 900),
                                    has_touch=mobile,is_mobile=mobile,reduced_motion='reduce')
            page.set_default_timeout(6500)
            page.on('pageerror', lambda e: errors.setdefault('errors',[]).append(str(e)))
            for lang in ('','en/'):
                for slug in SLUGS:
                    assert page.goto(f'{BASE}/{lang}projects/{slug}/').ok
                    page.locator('.case h1').wait_for()
                    page.wait_for_timeout(100)
                    issues = page.evaluate(CHECK,mobile)
                    if issues:
                        errors[lang+slug] = issues
                    if slug == 'taat' and not lang:
                        page.locator('.case-intro-grid').screenshot(caret='initial',path=OUT/f'{engine}-{w}.png')
            page.close()
            (OUT/f'{engine}-{w}.json').write_text(json.dumps(errors,indent=2))
            print(engine, w, str(errors)[:420] if errors else 'PASS 6 projects x 2 languages',flush=True)
            if errors:
                sys.exit(1)
        browser.close()
