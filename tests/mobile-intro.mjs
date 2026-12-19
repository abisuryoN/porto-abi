// Run with Vite dev (5173) and preview (4173). Optional filters: webkit 4173 390 [fallback]
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdir, rename, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
// Reuse the Playwright installation that runs the Python browser suite.
const pw = require(execFileSync('python3', ['-c',
  "from pathlib import Path; import playwright; print(Path(playwright.__file__).parent/'driver'/'package')",
], { encoding: 'utf8' }).trim())

const out = '.taste-skill/mobile-intro'
const sizes = [[320, 568], [360, 740], [375, 812], [390, 844], [414, 896], [430, 932]]
const [engineFilter, portFilter, widthFilter, mode] = process.argv.slice(2)
const fallback = mode === 'fallback'

async function centre(page) {
  const { x, y, width, height } = await page.locator('.intro-grip').boundingBox()
  return [Math.round(x + width / 2), Math.round(y + height / 2)]
}

async function until(page, check, reason) {
  const deadline = Date.now() + 12000
  while (Date.now() < deadline) {
    if (await check()) return
    await page.waitForTimeout(45)
  }
  throw Error(reason)
}

// Playwright only exposes taps publicly. Drive the browsers' touch protocols
// directly and check that the page received trusted touch pointer events.
async function swing(page, engine, viewport, shot) {
  const { width, height } = viewport
  const session = engine === 'chrome' ? await page.context().newCDPSession(page)
    : pw._connection.toImpl(page).delegate._pageProxySession
  const start = await centre(page)
  let [x, y] = start
  const touch = (type, px = x, py = y) => session.send('Input.dispatchTouchEvent', {
    type, touchPoints: type === 'touchEnd' && engine === 'chrome' ? []
      : [{ id: 1, x: Math.round(px), y: Math.round(py) }],
  })
  async function drag(dx, dy) {
    for (let i = 1; i <= 9; i++) {
      await touch('touchMove', x + dx * i / 9, y + dy * i / 9)
      await page.waitForTimeout(25)
    }
    x += dx
    y += dy
    await page.waitForTimeout(200)
    return centre(page)
  }
  await touch('touchStart')
  const raised = await drag(width * .18, -height * .11)
  assert(raised[0] > start[0] + width * .08 && raised[1] < start[1] - height * .04, JSON.stringify({ start, raised }))
  await shot('drag')
  const pulled = await drag(-width * .38, height * .17)
  assert(pulled[0] < start[0] - width * .08 && pulled[1] > raised[1] + height * .07, JSON.stringify({ raised, pulled }))
  await touch('touchEnd')
  const release = []
  for (let i = 0; i < 13; i++) {
    await page.waitForTimeout(90)
    release.push((await centre(page))[0])
  }
  const events = await page.evaluate(() => window.touches)
  assert(events.pointerdown && events.pointermove > 2 && events.pointerup, JSON.stringify(events))
  assert(Math.max(...release) > width / 2 + width * .01, JSON.stringify(release))
  return { events, start, raised, pulled, release }
}

async function exercise(browser, engine, port, viewport) {
  const { width, height } = viewport
  const dir = out + '/' + [port, engine, width, mode].filter(Boolean).join('-')
  await mkdir(dir, { recursive: true })
  const ctx = await browser.newContext({
    ...pw.devices[engine === 'chrome' ? 'Pixel 5' : 'iPhone 13'],
    viewport, screen: viewport, deviceScaleFactor: 1, isMobile: true, hasTouch: true,
    recordVideo: { dir, size: viewport },
  })
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.setDefaultTimeout(15000)
  const shot = name => page.screenshot({ path: dir + '/' + name + '.png', caret: 'initial' })
  try {
    await page.addInitScript(() => {
      window.touches = {}
      for (const name of ['pointerdown', 'pointermove', 'pointerup']) {
        document.addEventListener(name, e => {
          if (e.isTrusted && e.pointerType === 'touch' && e.target.closest('.intro-grip'))
            window.touches[name] = (window.touches[name] || 0) + 1
        }, true)
      }
      window.firstPage = new Promise(resolve => {
        function sample() {
          const page = document.querySelector('.page')
          if (!page) return requestAnimationFrame(sample)
          resolve(getComputedStyle(page).visibility)
        }
        requestAnimationFrame(sample)
      })
    })
    if (fallback) {
      await page.addInitScript(() => {
        sessionStorage.setItem('portfolio-intro', 'closed')
        const original = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function(type, ...options) {
          return type.startsWith('webgl') ? null : original.call(this, type, ...options)
        }
      })
    }
    const url = 'http://127.0.0.1:' + port + (fallback ? '/en/?intro=1' : '/')
    await page.goto(url, { waitUntil: 'domcontentloaded' })
    await page.locator('html[data-intro="playing"] dialog.intro[open] canvas').waitFor()
    assert.equal(await page.evaluate(() => window.firstPage), 'hidden', 'Homepage visible before intro')
    await until(page, async () => {
      const [x, y] = await centre(page)
      return Math.abs(y - height / 2) < height * .04 && Math.abs(x - width / 2) < width * .075
    }, 'Card never dropped into view')
    await page.waitForTimeout(1150)
    if (!fallback) {
      await until(page, () => page.evaluate(() =>
        !!document.querySelector('.intro-scene canvas')?.getContext('webgl2')), 'WebGL never became available')
    }
    const info = await page.evaluate(() => {
      const canvas = document.querySelector('.intro-scene canvas')
      const gl = canvas.getContext('webgl2')
      return {
        width: innerWidth, height: innerHeight, touch: navigator.maxTouchPoints > 0 || 'ontouchstart' in window,
        webgl: !!gl && !gl.isContextLost(), canvas2d: !gl && !!canvas.getContext('2d'),
        stored: sessionStorage.getItem('portfolio-intro'),
        overflow: document.documentElement.scrollWidth > innerWidth,
        onTop: [.5, .95].every(y => !!document.elementFromPoint(innerWidth / 2, innerHeight * y)?.closest('dialog.intro')),
        covered: getComputedStyle(document.querySelector('.page')).visibility === 'hidden',
      }
    })
    assert((fallback ? info.canvas2d : info.webgl) && info.onTop && info.covered && !info.overflow &&
      info.stored === (fallback ? 'closed' : null) && info.width === width && info.height === height, JSON.stringify(info))
    await shot('card')
    const gesture = await swing(page, engine, viewport, shot)
    assert.equal(await page.evaluate(() => scrollY), 0)
    await page.locator('.intro-close').tap()
    await page.locator('.intro-welcome').waitFor()
    assert.deepEqual(await page.locator('.intro-word').allTextContents(), [
      ...fallback ? ['WELCOME TO', 'MY PORTFOLIO'] : ['SELAMAT DATANG', 'DI PORTOFOLIO'], 'ABI SURYO NEGORO',
    ])
    await until(page, () => page.locator('.intro-word').evaluateAll(lines =>
      lines.length === 3 && lines.every(el => Number(getComputedStyle(el).opacity) > .99 &&
        el.getBoundingClientRect().width <= innerWidth)), 'Welcome animation missing or clipped')
    await shot('welcome')
    await page.locator('.intro').waitFor({ state: 'detached' })
    await page.locator('.hero-h1').waitFor()
    await page.waitForTimeout(1100)
    await shot('home')
    await page.waitForTimeout(engine === 'webkit' ? 2400 : 300)
    assert(await page.evaluate(() => sessionStorage.getItem('portfolio-intro') === 'closed' &&
      !document.documentElement.dataset.intro && document.documentElement.scrollWidth <= innerWidth &&
      getComputedStyle(document.body).overflowY !== 'hidden'))
    assert.deepEqual(errors, [])
    await writeFile(dir + '/motion.json', JSON.stringify({ url, engine, version: browser.version(), ...info, ...gesture }, null, 2))
    console.log('PASS', port, engine, width, gesture.events)
  } catch (err) {
    await shot('failure').catch(() => {})
    console.error('FAIL', port, engine, width, err.message, errors)
    process.exitCode = 1
  } finally {
    await ctx.close()
    await rename(await page.video().path(), dir + '/intro.webm')
  }
}

for (const engine of ['webkit', 'chrome']) {
  if (engineFilter && engineFilter !== engine) continue
  const browser = engine === 'chrome' ? await pw.chromium.launch({ channel: 'chrome' }) : await pw.webkit.launch()
  try {
    for (const port of [4173, 5173]) {
      if (portFilter && Number(portFilter) !== port) continue
      for (const [width, height] of sizes) {
        if (!widthFilter || Number(widthFilter) === width) await exercise(browser, engine, port, { width, height })
      }
    }
  } finally {
    await browser.close()
  }
}
