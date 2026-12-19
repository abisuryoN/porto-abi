import { HEIGHT } from './dynamics'

// Same simulation and print as WebGL. No 3D dependency or GPU context.
export function createFallback(canvas, art) {
  const ctx = canvas.getContext('2d')
  return {
    resize({ width, height }) {
      const ratio = Math.min(devicePixelRatio, 1.5)
      canvas.width = width * ratio
      canvas.height = height * ratio
    },
    draw({ width, scale, chain, card, roll, yaw }) {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      const unit = scale * canvas.width / width
      ctx.save()
      ctx.translate(canvas.width / 2, 0)
      ctx.scale(unit, unit)
      ctx.lineWidth = 0.133
      ctx.strokeStyle = '#1a1918'
      ctx.lineJoin = 'round'
      ctx.beginPath()
      chain.forEach(p => ctx.lineTo(p.x, p.y))
      ctx.stroke()
      ctx.translate(card.x, card.y)
      ctx.rotate(roll)
      const face = Math.cos(yaw)
      ctx.scale(Math.max(Math.abs(face), 0.028), 1)
      const top = -HEIGHT / 2
      ctx.beginPath()
      ctx.roundRect(-0.5, top, 1, HEIGHT, 0.055)
      ctx.save()
      ctx.shadowColor = 'rgba(26,24,21,.26)'
      ctx.shadowOffsetY = unit * 0.06
      ctx.shadowBlur = unit * 0.075
      ctx.fill()
      ctx.restore()
      ctx.clip()
      ctx.drawImage(face > 0 ? art.front : art.back, -0.5, top, 1, HEIGHT)
      ctx.restore()

      ctx.save()
      ctx.translate(canvas.width / 2 + card.x * unit, card.y * unit)
      ctx.scale(unit, unit)
      ctx.rotate(roll)
      ctx.strokeStyle = '#73716e'
      ctx.lineWidth = 0.018
      ctx.beginPath()
      ctx.ellipse(0, top - 0.09, 0.05, 0.094, 0, 0, 2 * Math.PI)
      ctx.stroke()
      ctx.fillStyle = '#181716'
      ctx.fillRect(-0.046, top - 0.043, 0.092, 0.126)
      ctx.fillStyle = '#c3c1b9'
      ctx.beginPath()
      ctx.arc(0, top + 0.02, 0.018, 0, 2 * Math.PI)
      ctx.fill()
      ctx.restore()
    },
    dispose() { canvas.width = canvas.height = 0 },
  }
}
