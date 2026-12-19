// Artwork is shared by the laminated WebGL surfaces and the canvas fallback.
const paper = '#f0efeb'
const ink = '#141414'
const red = '#bd1734'
const sans = '"Libre Franklin", Arial, sans-serif'
const serif = '"Source Serif 4", Georgia, serif'

function surface(width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas.getContext('2d')
}

function text(ctx, str, x, y, font, color, spacing = 0, maxWidth = 880) {
  ctx.fillStyle = color
  ctx.font = font
  ctx.letterSpacing = spacing + 'px'
  ctx.fillText(str, x, y, maxWidth)
}

// Fine, interlocking waves echo the edge of the paper on the homepage.
function lines(ctx, y, color) {
  ctx.strokeStyle = color
  ctx.lineWidth = 2.4
  for (let i = 0; i < 38; i++) {
    ctx.beginPath()
    ctx.moveTo(-20, y + i * 7)
    ctx.bezierCurveTo(370, y - 540 + i * 26, 590, y + 290 - i * 16, 1020, y - 95 + i * 11)
    ctx.stroke()
  }
}

function footer(ctx, color) {
  // The width sequence of the bars is taken from the owner's initials.
  let x = 65
  ctx.fillStyle = color
  for (const char of 'ABISURYONEGORO') {
    const bits = char.charCodeAt(0)
    for (let i = 0; i < 2; i++) {
      const width = ((bits >> (2 * i)) & 3) * 3 + 4
      ctx.fillRect(x, 1348, width, 67)
      x += width + 6
    }
  }
  text(ctx, 'abisuryo.web.id', 573, 1399, '600 47px ' + sans, color, -1, 358)

  // A tiled grain keeps the ink from looking like a flat screen.
  const tile = surface(128, 128)
  const grain = tile.createImageData(128, 128)
  for (let i = 0; i < grain.data.length; i += 4) {
    const value = Math.random() < 0.5 ? 0 : 255
    grain.data.set([value, value, value, Math.random() * 8], i)
  }
  tile.putImageData(grain, 0, 0)
  ctx.fillStyle = ctx.createPattern(tile.canvas, 'repeat')
  ctx.fillRect(0, 0, 1000, 1480)
}

function paperSurface(width) {
  const ctx = surface(width, Math.round(width * 1.48))
  ctx.scale(width / 1000, width / 1000)
  return ctx
}

function printFront(photo, hero, width) {
  const ctx = paperSurface(width)
  ctx.fillStyle = red
  ctx.fillRect(0, 0, 1000, 850)
  text(ctx, 'ASN', 55, 147, '600 114px ' + serif, paper, -6)
  text(ctx, '</>', 796, 141, '700 76px ' + sans, paper, -5)
  if (photo.naturalWidth) {
    // Frame the original portrait from just above the hair to the shoulders.
    const crop = photo.naturalWidth * 0.78
    ctx.drawImage(photo, (photo.naturalWidth - crop) / 2, photo.naturalHeight * 0.28,
      crop, crop * 0.64, 0, 192, 1000, 640)
  }
  ctx.fillStyle = ink
  ctx.fillRect(0, 832, 1000, 648)
  text(ctx, hero.title, 59, 988, '700 110px ' + sans, paper, -5)
  text(ctx, hero.role, 65, 1078, '500 54px ' + sans, paper, -1.2)
  text(ctx, hero.caption, 65, 1229, 'italic 58px ' + serif, paper, -1.4)
  footer(ctx, paper)
  return ctx.canvas
}

function printBack(hero, width) {
  const ctx = paperSurface(width)
  ctx.fillStyle = paper
  ctx.fillRect(0, 0, 1000, 1480)
  text(ctx, 'ASN', 52, 395, '600 340px ' + serif, ink, -26)
  text(ctx, '.', 595, 395, '700 328px ' + sans, red)
  lines(ctx, 640, '#c41e3ab0')
  ctx.fillStyle = paper
  ctx.fillRect(0, 776, 1000, 544)
  const [php, laravel, ci, mysql, react, js] = hero.stack
  const rows = [['Backend', php + ' · ' + laravel + ' · ' + ci], ['Frontend', react + ' · ' + js], ['Database', mysql]]
  rows.forEach(([label, value], i) => {
    const y = 854 + i * 158
    text(ctx, label, 64, y, 'italic 54px ' + serif, red)
    text(ctx, value, 62, y + 75, '700 66px ' + sans, ink, -2)
  })
  footer(ctx, ink)
  return ctx.canvas
}

function printStrap() {
  const ctx = surface(192, 1056)
  ctx.fillStyle = '#171616'
  ctx.fillRect(0, 0, 192, 1056)
  ctx.save()
  ctx.translate(96, 528)
  ctx.rotate(-Math.PI / 2)
  ctx.textAlign = 'center'
  text(ctx, 'ASN', -340, 36, '600 112px ' + serif, paper, -9)
  ctx.fillStyle = red
  ctx.fillRect(-151, -51, 13, 102)
  text(ctx, 'abisuryo.web.id', 182, 23, '600 75px ' + sans, paper, -2)
  ctx.restore()
  for (let y = 0; y < 1056; y += 6) {
    ctx.fillStyle = 'rgba(255,255,255,.12)'
    ctx.fillRect(0, y, 192, 2)
    ctx.fillStyle = 'rgba(0,0,0,.42)'
    ctx.fillRect(0, y + 3, 192, 2)
  }
  for (let x = 0; x < 192; x += 4) {
    ctx.fillStyle = 'rgba(0,0,0,.21)'
    ctx.fillRect(x, 0, 1, 1056)
  }
  for (const x of [7, 182]) {
    ctx.fillStyle = '#85817c'
    for (let y = 0; y < 1056; y += 24) ctx.fillRect(x, y, 3, 14)
  }
  return ctx.canvas
}

export async function artwork(hero, scale) {
  const width = Math.min(1000, Math.max(480, Math.round(scale * devicePixelRatio * 1.6)))
  const photo = new Image()
  photo.src = '/images/id/Potret frontal dengan lengan rileks.png'
  await Promise.allSettled([photo.decode(), document.fonts.load('700 36px ' + sans),
    document.fonts.load('600 36px ' + serif), document.fonts.load('italic 36px ' + serif)])
  return { front: printFront(photo, hero, width), back: printBack(hero, width), strap: printStrap() }
}
