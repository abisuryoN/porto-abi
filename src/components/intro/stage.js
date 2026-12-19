import { createRig, HEIGHT } from './dynamics'
import { createFallback } from './fallback'
import { artwork } from './print'

export function mountStage(container, button, hero, reduced) {
  const limited = navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 4
  const rig = createRig(reduced)
  const { pose } = rig
  const canvas = document.createElement('canvas')
  let view, art, frame, last, context, previewTimer, disposed = false
  let pointer, moved = false
  const listeners = new AbortController()
  const options = { signal: listeners.signal }

  function tick(now) {
    frame = 0
    const moving = rig.advance((now - last) / 1000)
    last = now
    const { scale, card, roll } = pose
    button.style.transform = 'translate(-50%, -50%) translate(' + card.x * scale + 'px,' +
      card.y * scale + 'px) rotate(' + roll + 'rad)'
    try {
      view.draw(pose)
    } catch (error) {
      if (!context) throw error
      // Some mobile GPUs accept a context but fail on the first render.
      return fallback()
    }
    if (moving) frame = requestAnimationFrame(tick)
  }

  function wake() {
    if (disposed || !view || frame) return
    last = performance.now()
    frame = requestAnimationFrame(tick)
  }

  function resize() {
    if (!container.clientWidth || !container.clientHeight) return
    rig.resize(container.clientWidth, container.clientHeight)
    button.style.width = pose.scale + 'px'
    button.style.height = pose.scale * HEIGHT + 'px'
    view?.resize(pose)
    wake()
  }

  function present(next, surface) {
    const replacing = !!view
    view?.dispose()
    view = next
    view.resize(pose)
    if (replacing) view.draw(pose)
    container.replaceChildren(surface)
    wake()
  }

  function showCanvas() {
    const surface = document.createElement('canvas')
    present(createFallback(surface, art), surface)
  }

  function releaseContext() {
    canvas.removeEventListener('webglcontextlost', fallback)
    if (context && !context.isContextLost()) context.getExtension('WEBGL_lose_context')?.loseContext()
    context = null
  }

  function fallback() {
    if (disposed) return
    releaseContext()
    if (art) showCanvas()
  }

  async function start() {
    const printed = artwork(hero, pose.scale)
    const useGPU = !reduced && !navigator.connection?.saveData && window.WebGL2RenderingContext
    if (useGPU) {
      try {
        context = canvas.getContext('webgl2', {
          alpha: true, antialias: !limited, powerPreference: 'low-power',
        })
      } catch { /* A privacy setting may block context creation. */ }
    }
    const scene = context && import('./scene').catch(() => null)
    art = await printed
    if (disposed) return
    if (!context) return fallback()
    // Keep the same rig and pointer capture while a slow 3D chunk loads.
    // A temporary 2D surface must not permanently disable a working GPU.
    previewTimer = setTimeout(showCanvas, 1200)
    const module = await scene
    clearTimeout(previewTimer)
    if (disposed) return
    if (!module || context.isContextLost()) return fallback()
    canvas.addEventListener('webglcontextlost', fallback, options)
    present(module.createScene(canvas, context, art, pose, limited), canvas)
  }

  function flip() {
    rig.flip()
    wake()
  }

  button.addEventListener('pointerdown', event => {
    if (reduced || !event.isPrimary || event.button !== 0) return
    pointer = event
    moved = false
    button.setPointerCapture(event.pointerId)
    rig.grab()
    wake()
  }, options)
  button.addEventListener('pointermove', event => {
    if (pointer?.pointerId !== event.pointerId) return
    const dx = event.clientX - pointer.clientX
    const dy = event.clientY - pointer.clientY
    if (!moved && Math.hypot(dx, dy) < 4) return
    moved = true
    rig.move(dx / pose.scale, dy / pose.scale)
    pointer = event
  }, options)
  function release(event) {
    if (pointer?.pointerId !== event.pointerId) return
    pointer = null
    rig.release()
    wake()
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    button.addEventListener(type, release, options)
  }
  button.addEventListener('click', event => {
    if (!moved || !event.detail) flip()
    moved = false
  }, options)
  button.addEventListener('keydown', event => {
    const directions = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }
    if (directions[event.key]) {
      event.preventDefault()
      rig.nudge(...directions[event.key])
      wake()
    }
  }, options)

  resize()
  const observer = new ResizeObserver(() => {
    if (pose.width !== container.clientWidth || pose.height !== container.clientHeight) resize()
  })
  observer.observe(container)
  const startup = requestAnimationFrame(() => start().catch(fallback))

  return {
    flip,
    pull(progress) {
      rig.pull(progress)
      wake()
    },
    dispose() {
      if (disposed) return
      disposed = true
      clearTimeout(previewTimer)
      cancelAnimationFrame(startup)
      cancelAnimationFrame(frame)
      observer.disconnect()
      listeners.abort()
      view?.dispose()
      releaseContext()
      container.replaceChildren()
    },
  }
}
