import {
  AmbientLight, BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3,
  CylinderGeometry, DirectionalLight, DoubleSide, ExtrudeGeometry, Group, LinearFilter, Mesh,
  MeshBasicMaterial, MeshMatcapMaterial, MeshPhongMaterial, PerspectiveCamera,
  PlaneGeometry, RepeatWrapping, Scene, Shape, SRGBColorSpace, TorusGeometry,
  Vector3, WebGLRenderer,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { HEIGHT, SWIVEL } from './dynamics'

function texture(canvas) {
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  return map
}

function paint(width, height, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d'))
  return texture(canvas)
}

function add(parent, geometry, material, y = 0, z = 0) {
  const mesh = new Mesh(geometry, material)
  mesh.position.set(0, y, z)
  parent.add(mesh)
  return mesh
}

function rectangle(w, h, r, cy = 0) {
  const shape = new Shape()
  const x = w / 2, top = cy + h / 2, bottom = cy - h / 2
  shape.moveTo(-x + r, top)
  shape.lineTo(x - r, top)
  shape.quadraticCurveTo(x, top, x, top - r)
  shape.lineTo(x, bottom + r)
  shape.quadraticCurveTo(x, bottom, x - r, bottom)
  shape.lineTo(-x + r, bottom)
  shape.quadraticCurveTo(-x, bottom, -x, bottom + r)
  shape.lineTo(-x, top - r)
  shape.quadraticCurveTo(-x, top, -x + r, top)
  return shape
}

function badge(parent, art) {
  const shape = rectangle(1, HEIGHT, 0.055)
  shape.holes.push(rectangle(0.22, 0.046, 0.022, HEIGHT / 2 - 0.074))
  const geometry = new ExtrudeGeometry(shape, {
    depth: 0.016, bevelThickness: 0.005, bevelSize: 0.004, bevelSegments: 3, curveSegments: 8,
  })
  // ExtrudeGeometry emits two equal lids followed by the edge and slot.
  const face = geometry.groups[0].count / 2
  const edge = geometry.groups[1]
  geometry.clearGroups()
  geometry.addGroup(0, face, 0)
  geometry.addGroup(face, face, 1)
  geometry.addGroup(edge.start, edge.count, 2)
  const { position, uv } = geometry.attributes
  for (let i = 0; i < face * 2; i++) {
    uv.setXY(i, 0.5 + position.getX(i) * (i < face ? -1 : 1), 0.5 + position.getY(i) / HEIGHT)
  }
  const laminate = canvas => {
    const map = texture(canvas)
    map.minFilter = LinearFilter
    map.generateMipmaps = false
    return new MeshPhongMaterial({ map, specular: 0x343231, shininess: 48 })
  }
  add(parent, geometry, [
    laminate(art.back), laminate(art.front),
    new MeshPhongMaterial({ color: 0x292728, specular: 0xbab7af, shininess: 22 }),
  ], -SWIVEL, -0.008)
}

function hardware(parent) {
  // A small studio reflection map gives the curved metal contrasting soft
  // boxes without loading an HDR environment or running a cubemap pass.
  const studio = paint(256, 256, ctx => {
    const gradient = ctx.createLinearGradient(60, 0, 180, 256)
    const stops = ['#161615','#fff','#a09e9a','#343537','#fafafa','#fff','#737477',
      '#202023','#605e5a','#edebe7','#97999b','#343535','#f8f7ef']
    stops.forEach((color, i) => gradient.addColorStop(i / (stops.length - 1), color))
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 256, 256)
  })
  const chrome = new MeshMatcapMaterial({ matcap: studio })
  const band = new MeshPhongMaterial({ color: 0x191818, specular: 0x343434 })
  const box = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 3, r)
  // Crimp, swivel pin, ring and folded tab passing through the punched slot.
  const crimp = add(parent, box(0.154, 0.054, 0.051, 0.012), chrome, -0.018)
  add(parent, new CylinderGeometry(0.025, 0.028, 0.043, 20), chrome, -0.059)
  add(parent, new TorusGeometry(0.052, 0.012, 12, 40), chrome, -0.119)
  for (const side of [-1, 1]) {
    add(parent, box(0.096, 0.105, 0.016, 0.007), band, -0.202, side * 0.024)
    const stud = add(parent, new CylinderGeometry(0.018, 0.021, 0.011, 24), chrome, -0.2, side * 0.036)
    stud.rotation.x = Math.PI / 2
  }
  add(parent, box(0.096, 0.019, 0.06, 0.009), band, -0.252)
  add(parent, box(0.096, 0.019, 0.06, 0.009), band, -0.15)
  return crimp
}

function ribbon(scene, strap, chain) {
  const sections = 32
  const geometry = new BufferGeometry()
  const vertices = (sections + 1) * 2
  const positions = new BufferAttribute(new Float32Array(vertices * 3), 3)
  const uv = new BufferAttribute(new Float32Array(vertices * 2), 2)
  const triangles = []
  for (let i = 0; i < sections * 2; i += 2) triangles.push(i, i + 2, i + 1, i + 1, i + 2, i + 3)
  geometry.setIndex(triangles)
  geometry.setAttribute('position', positions)
  geometry.setAttribute('uv', uv)
  const map = texture(strap)
  map.wrapT = RepeatWrapping
  const material = new MeshPhongMaterial({ map, side: DoubleSide, specular: 0x171717, shininess: 8 })
  add(scene, geometry, material).frustumCulled = false
  const curve = new CatmullRomCurve3(chain.map(() => new Vector3()))
  const point = new Vector3(), previous = new Vector3(), tangent = new Vector3()
  return (twist, top, slack) => {
    chain.forEach(({ x, y }, i) => {
      const bow = Math.sin(Math.PI * i / (chain.length - 1))
      curve.points[i].set(x, top - y, -slack * bow * 0.45)
    })
    let distance = 0
    for (let i = 0; i <= sections; i++) {
      const t = i / sections
      curve.getPoint(t, point)
      curve.getTangent(t, tangent)
      tangent.z = 0
      tangent.normalize()
      if (i) distance += previous.distanceTo(point)
      previous.copy(point)
      const angle = twist * t * t
      for (let j = 0; j <= 1; j++) {
        const side = j === 0 ? -0.067 : 0.067
        const width = side * Math.cos(angle)
        positions.setXYZ(i * 2 + j, point.x - tangent.y * width, point.y + tangent.x * width, point.z - side * Math.sin(angle))
        uv.setXY(i * 2 + j, j, -distance / 0.737)
      }
    }
    positions.needsUpdate = uv.needsUpdate = true
    geometry.computeVertexNormals()
  }
}

function shadow(scene) {
  const map = paint(400, 540, ctx => {
    ctx.shadowColor = '#241912'
    ctx.shadowBlur = 35
    ctx.shadowOffsetX = 500
    ctx.beginPath()
    ctx.roundRect(-435, 70, 270, 400, 14)
    ctx.fill()
  })
  const material = new MeshBasicMaterial({ map, transparent: true, opacity: 0.17, depthWrite: false, side: DoubleSide })
  return add(scene, new PlaneGeometry(1.55, 2.09), material)
}

export function createScene(canvas, context, art, pose, limited) {
  const renderer = new WebGLRenderer({ canvas, context, alpha: true })
  const scene = new Scene()
  const camera = new PerspectiveCamera(30, 1, 0.1, 30)
  const pivot = new Group()
  scene.add(pivot, new AmbientLight(0xfffafa, 2))
  const light = new DirectionalLight(0xfffcf6, 1.65)
  light.position.set(-3, 2.7, 5)
  scene.add(light)
  const fill = new DirectionalLight(0xf2f6ff, 0.56)
  fill.position.set(4, 1, 2)
  scene.add(fill)
  badge(pivot, art)
  const crimp = hardware(pivot)
  const strap = ribbon(scene, art.strap, pose.chain)
  const shade = shadow(scene)

  let renderWidth
  return {
    resize({ width, height, scale }) {
      // Only allocate pixels around the moving object on wide displays.
      renderWidth = Math.min(width, Math.ceil(scale * 2.35))
      const dpr = Math.min(devicePixelRatio, limited ? 1.25 : 2, Math.sqrt(2100000 / (renderWidth * height)))
      renderer.setDrawingBufferSize(renderWidth, height, dpr)
      canvas.style.width = renderWidth + 'px'
      camera.position.z = height / scale / (2 * Math.tan(Math.PI / 12))
    },
    draw(pose) {
      const { width, height, scale, card, chain, yaw, pitch, roll } = pose
      const offset = (width - renderWidth) / 2
      const left = Math.round(offset + Math.max(-offset, Math.min(offset, card.x * scale * 0.65)))
      canvas.style.transform = 'translateX(' + left + 'px)'
      camera.setViewOffset(width, height, left, 0, renderWidth, height)
      const top = height / (2 * scale)
      const tip = chain.at(-1)
      pivot.position.set(tip.x, top - tip.y, 0)
      pivot.rotation.set(pitch, yaw, -roll, 'ZXY')
      shade.position.set(card.x + 0.04, top - card.y - 0.068, -0.86)
      shade.rotation.set(pitch, yaw, -roll, 'ZXY')
      shade.scale.setScalar(1 + 0.86 / camera.position.z)
      const twist = Math.sin(yaw) * 0.52
      crimp.rotation.y = twist - yaw
      strap(twist, top, pose.slack)
      renderer.render(scene, camera)
    },
    dispose() {
      const resources = new Set()
      scene.traverse(object => {
        if (!object.isMesh) return
        resources.add(object.geometry)
        for (const material of [object.material].flat()) {
          resources.add(material)
          if (material.map) resources.add(material.map)
          if (material.matcap) resources.add(material.matcap)
        }
      })
      resources.forEach(resource => resource.dispose())
      renderer.dispose()
    },
  }
}
