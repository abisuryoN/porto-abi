import test from 'node:test'
import assert from 'node:assert/strict'
import { createRig, HEIGHT, SWIVEL } from '../src/components/intro/dynamics.js'

for (const [width, height, fps] of [[320, 568, 20], [390, 844, 60], [1440, 900, 120]]) {
  test(`${width}px, ${fps} fps: drop, pull, release, rest, turn and lift`, () => {
    const rig = createRig(false)
    rig.resize(width, height)
    const { chain, card } = rig.pose
    const tip = chain.at(-1)
    function tick() {
      const moving = rig.advance(1 / fps)
      assert.ok(chain.every(node => Number.isFinite(node.x + node.y)))
      assert.ok(Math.abs(Math.hypot(card.x - tip.x, card.y - tip.y) - SWIVEL) < 0.002)
      return moving
    }

    assert.ok(card.y + HEIGHT / 2 < 0)
    for (let i = 0; i < fps * 3; i++) tick()
    const originalY = card.y
    assert.ok(Math.abs(originalY * rig.pose.scale / height - 0.5) < 0.025)
    rig.grab()
    rig.move(0.32, -0.28)
    for (let i = 0; i < fps / 2; i++) tick()
    assert.ok(card.y < originalY - 0.15 && card.x > 0.22)
    assert.ok(Math.abs(tip.y - (originalY - SWIVEL)) > 0.05)
    assert.ok(Math.abs(rig.pose.roll) > 0.03)

    rig.release()
    let minX = Infinity, stopped = false
    for (let i = 0; i < fps * 15; i++) {
      if (!tick()) {
        stopped = true
        break
      }
      minX = Math.min(minX, card.x)
    }
    assert.ok(minX < -0.025 && stopped)
    assert.ok(Math.abs(card.x) < 0.005 && Math.abs(card.y - originalY) < 0.03)
    rig.flip()
    for (let i = 0; i < fps * 2; i++) tick()
    assert.ok(Math.abs(rig.pose.yaw - Math.PI) < 0.01)
    for (let i = 1; i <= fps / 2; i++) {
      rig.pull(2 * i / fps)
      tick()
    }
    assert.ok(card.y + HEIGHT / 2 < 0)
  })
}
