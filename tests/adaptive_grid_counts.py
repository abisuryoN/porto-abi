"""Verify count-based mobile grid geometry, including unused counts."""
from playwright.sync_api import sync_playwright

BASE = 'http://127.0.0.1:5173/projects/taat/'

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome')
    for width in (320, 430):
        page = browser.new_page(viewport={'width': width, 'height': 844})
        page.goto(BASE, wait_until='domcontentloaded')
        for count, columns, rows in ((1, 1, 1), (2, 2, 1), (3, 3, 1), (4, 2, 2),
                                     (5, 6, 2), (6, 3, 2), (7, 3, 3), (8, 6, 3), (9, 3, 3)):
            mode = 'one' if count == 1 else 'two' if count in (2, 4) else \
                   'balanced-two' if count == 5 or count > 6 and count % 3 == 2 else 'three'
            result = page.evaluate("""({count, mode}) => {
              const grid = document.createElement('div')
              grid.className = 'case-intro-grid case-adaptive-grid'
              grid.dataset.grid = mode
              grid.dataset.count = count
              grid.dataset.last = count % 3
              grid.style.cssText = 'position:absolute;left:-9999px;width:calc(100vw - 32px)'
              for (let i = 0; i < count; i++) {
                const card = document.createElement('div')
                card.style.height = '24px'
                grid.append(card)
              }
              document.body.append(grid)
              const children = [...grid.children]
              const result = {
                columns: getComputedStyle(grid).gridTemplateColumns.split(' ').length,
                rows: new Set(children.map(card => card.offsetTop)).size,
                lastWidths: children.slice(-2).map(card => Math.round(card.getBoundingClientRect().width)),
                fullWidth: Math.round(grid.getBoundingClientRect().width),
                gap: parseFloat(getComputedStyle(grid).columnGap),
              }
              grid.remove()
              return result
            }""", {'count': count, 'mode': mode})
            assert (result['columns'], result['rows']) == (columns, rows), (width, count, result)
            assert 10 <= result['gap'] <= 14, (width, count, result)
            if count in (5, 8):
                assert abs(result['lastWidths'][0] - result['lastWidths'][1]) <= 1, result
            if count == 7:
                assert result['lastWidths'][-1] == result['fullWidth'], result
        print('PASS adaptive counts 1–9 at', width, flush=True)
        page.close()
    browser.close()
