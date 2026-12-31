/**
 * Three.js MG logo scene — production refactor of the owner's prototype
 * (reference/ai_studio_code.html). Kept: rounded 3-part tube path, vertex
 * height gradient, bloom, tracer head + point light, camera sweep, glow pulse.
 * Added per TRD §4: finite RAF + full dispose(), module API, hoisted vectors,
 * pixel-ratio cap, visibilitychange pause, OutputPass for correct sRGB.
 */
import * as THREE from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'

const TRACE_DURATION = 2.4
const GLOW_DURATION = 1.1
const TUBE_RADIUS = 0.115
const RADIAL_SEGS = 20

const TOP_COLOR = new THREE.Color(0x1f8291)
const BOTTOM_COLOR = new THREE.Color(0x52eb9c)
// Softer close-up at the sweep start (was (3.1,-1.7,3.8)) and a farther
// face-on end so the finished MG reads ≈35% of viewport height (owner fix-pass).
const CAM_START = new THREE.Vector3(2.0, -1.1, 4.6)
const CAM_END = new THREE.Vector3(0.0, 0.0, 10.4) // face-on; ≈35% of viewport height

const easeInOutCubic = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
const easeOutQuart = (x: number) => 1 - Math.pow(1 - x, 4)

/** Smooth rounded polyline through points, mirroring the prototype's buildRoundedPath. */
function buildRoundedPath(points: THREE.Vector3[], radii: number[]): THREE.CurvePath<THREE.Vector3> {
  const path = new THREE.CurvePath<THREE.Vector3>()
  let currentStart = points[0].clone()

  for (let i = 1; i < points.length - 1; i++) {
    const pPrev = points[i - 1]
    const pCurr = points[i]
    const pNext = points[i + 1]
    const r = radii[i - 1] || 0

    if (r <= 0) {
      path.add(new THREE.LineCurve3(currentStart, pCurr.clone()))
      currentStart = pCurr.clone()
      continue
    }

    const dirIn = new THREE.Vector3().subVectors(pCurr, pPrev).normalize()
    const dirOut = new THREE.Vector3().subVectors(pNext, pCurr).normalize()

    const cornerStart = pCurr.clone().sub(dirIn.multiplyScalar(r))
    const cornerEnd = pCurr.clone().add(dirOut.multiplyScalar(r))

    if (currentStart.distanceTo(cornerStart) > 0.001) {
      path.add(new THREE.LineCurve3(currentStart, cornerStart))
    }
    path.add(new THREE.QuadraticBezierCurve3(cornerStart, pCurr.clone(), cornerEnd))
    currentStart = cornerEnd
  }

  const last = points[points.length - 1]
  if (currentStart.distanceTo(last) > 0.001) {
    path.add(new THREE.LineCurve3(currentStart, last.clone()))
  }
  return path
}

function applyHeightGradient(geometry: THREE.BufferGeometry): void {
  const pos = geometry.attributes.position as THREE.BufferAttribute
  const colors = new Float32Array(pos.count * 3)
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i)
    const t = THREE.MathUtils.clamp((y + 1.35) / 2.7, 0, 1)
    const c = BOTTOM_COLOR.clone().lerp(TOP_COLOR, t)
    colors[i * 3] = c.r
    colors[i * 3 + 1] = c.g
    colors[i * 3 + 2] = c.b
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
}

interface TubePart {
  mesh: THREE.Mesh
  geometry: THREE.BufferGeometry
  material: THREE.MeshStandardMaterial
  tubularSegs: number
}

export interface LogoScene {
  /** Promise resolving when first frame has rendered. */
  ready: Promise<void>
  /** The WebGL canvas element (kept opaque during the open flight). */
  canvas: HTMLCanvasElement
  /** Runs trace + glow pulse (≈3.5 s). Resolves when the pulse settles. */
  playTrace(): Promise<void>
  /** Freeze the trace at the current frame and resolve playTrace() early (skip). */
  interrupt(): void
  getLogoGroup(): THREE.Group
  /** Camera, for true unprojection during the open handoff. */
  getCamera(): THREE.PerspectiveCamera
  /** Unproject a client-space point onto the logo plane (z=0 world). */
  screenToWorldOnPlane(clientX: number, clientY: number): { x: number; y: number }
  dispose(): void
}

export function createLogoScene(container: HTMLElement): LogoScene {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x132c2f)

  const camera = new THREE.PerspectiveCamera(42, container.clientWidth / container.clientHeight, 0.1, 100)
  camera.position.copy(CAM_START)

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
  renderer.setSize(container.clientWidth, container.clientHeight)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.1
  container.appendChild(renderer.domElement)

  const composer = new EffectComposer(renderer)
  composer.addPass(new RenderPass(scene, camera))
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(container.clientWidth, container.clientHeight),
    0.25,
    0.55,
    0.72,
  )
  composer.addPass(bloomPass)
  composer.addPass(new OutputPass())

  scene.add(new THREE.AmbientLight(0x88ffdd, 0.65))
  const keyLight = new THREE.DirectionalLight(0xaaffee, 1.8)
  keyLight.position.set(3, 5, 6)
  scene.add(keyLight)
  const rimLight = new THREE.DirectionalLight(0x1e8b9c, 1.4)
  rimLight.position.set(-5, -3, -2)
  scene.add(rimLight)

  // Paths (prototype §5). Radii follow the prototype's arrays.
  const pathM = buildRoundedPath(
    [
      new THREE.Vector3(1.45, -1.25, 0),
      new THREE.Vector3(1.45, 1.35, 0),
      new THREE.Vector3(0.0, 0.45, 0),
      new THREE.Vector3(-1.45, 1.35, 0),
      new THREE.Vector3(-1.45, -1.25, 0),
    ],
    [0, 0.28, 0.04, 0.28, 0],
  )
  const pathReturn = buildRoundedPath(
    [
      new THREE.Vector3(-1.45, -1.25, 0),
      new THREE.Vector3(-1.45, 1.35, 0),
      new THREE.Vector3(0.0, 0.45, 0),
    ],
    [0, 0.28, 0],
  )
  const pathG = buildRoundedPath(
    [
      // Starts exactly on the M's V centre line, nudged 0.02 below the vertex
      // so the G's tube overlaps the M's rounded corner — no gap, no flat end.
      new THREE.Vector3(0.0, 0.43, 0),
      new THREE.Vector3(0.74, -0.02, 0),
      new THREE.Vector3(0.74, -0.28, 0),
      new THREE.Vector3(-0.55, -0.28, 0),
      new THREE.Vector3(-0.55, -1.25, 0),
      new THREE.Vector3(0.56, -1.25, 0),
      new THREE.Vector3(0.56, -0.72, 0),
      new THREE.Vector3(-0.02, -0.72, 0),
    ],
    [0, 0.13, 0.24, 0.22, 0.18, 0],
  )

  const logoGroup = new THREE.Group()
  scene.add(logoGroup)

  const tubeMaterial = (): THREE.MeshStandardMaterial =>
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.28,
      metalness: 0.25,
      emissive: new THREE.Color(0x2be39b),
      emissiveIntensity: 0.08,
    })

  function createTubePart(path: THREE.CurvePath<THREE.Vector3>, tubularSegs: number): TubePart {
    const geometry = new THREE.TubeGeometry(path, tubularSegs, TUBE_RADIUS, RADIAL_SEGS, false)
    applyHeightGradient(geometry)
    geometry.setDrawRange(0, 0)
    const material = tubeMaterial()
    const mesh = new THREE.Mesh(geometry, material)
    logoGroup.add(mesh)
    return { mesh, geometry, material, tubularSegs }
  }

  const partM = createTubePart(pathM, 240)
  const partG = createTubePart(pathG, 190)

  const capGeo = new THREE.SphereGeometry(TUBE_RADIUS, 16, 16)
  const emissiveTargets: THREE.MeshStandardMaterial[] = []

  function createRestCap(point: THREE.Vector3): THREE.Mesh {
    const t = THREE.MathUtils.clamp((point.y + 1.35) / 2.7, 0, 1)
    const mat = new THREE.MeshStandardMaterial({
      color: BOTTOM_COLOR.clone().lerp(TOP_COLOR, t),
      roughness: 0.28,
      metalness: 0.25,
      emissive: new THREE.Color(0x2be39b),
      emissiveIntensity: 0.08,
    })
    emissiveTargets.push(mat)
    const cap = new THREE.Mesh(capGeo, mat)
    cap.position.copy(point)
    cap.visible = false
    logoGroup.add(cap)
    return cap
  }

  const capMStart = createRestCap(pathM.getPointAt(0))
  const capMEnd = createRestCap(pathM.getPointAt(1))
  const capGEnd = createRestCap(pathG.getPointAt(1))
  // Joint sphere where the G flows out of the M's V vertex: hides the G's
  // open tube end and the shading discontinuity at the junction (TASK 0).
  const capGJoint = createRestCap(pathG.getPointAt(0))
  emissiveTargets.push(partM.material, partG.material)

  const tipCap = new THREE.Mesh(capGeo, new THREE.MeshBasicMaterial({ color: 0xb8ffe4 }))
  tipCap.visible = false
  logoGroup.add(tipCap)

  const tracerLight = new THREE.PointLight(0x66ffbb, 0, 4)
  logoGroup.add(tracerLight)

  // --- State ---
  let startTime = -1
  let rafId = 0
  let disposed = false
  let playing = false
  let traceResolve: (() => void) | null = null
  const hidden = { value: false }

  const ready = new Promise<void>((resolve) => {
    // First render happens on the first RAF tick below.
    requestAnimationFrameOnce(() => resolve())
  })

  function requestAnimationFrameOnce(cb: () => void) {
    rafId = requestAnimationFrame(() => {
      composer.render()
      cb()
    })
  }

  function resetDrawState() {
    partM.geometry.setDrawRange(0, 0)
    partG.geometry.setDrawRange(0, 0)
    for (const m of emissiveTargets) m.emissiveIntensity = 0.08
    capMStart.visible = capMEnd.visible = capGEnd.visible = capGJoint.visible = false
    tipCap.visible = false
    bloomPass.strength = 0.25
    tracerLight.intensity = 0
    camera.position.copy(CAM_START)
  }

  function animate(now: number) {
    if (disposed) return
    rafId = requestAnimationFrame(animate)

    if (document.hidden || hidden.value) return // pause when tab hidden

    const elapsed = (now - startTime) / 1000
    const raw = Math.min(elapsed / TRACE_DURATION, 1)

    // Phases: [0..0.46] draw M · [0.46..0.62] glide to centre · [0.62..1] draw G
    const tM = easeInOutCubic(THREE.MathUtils.clamp(raw / 0.46, 0, 1))
    const tReturn = easeInOutCubic(THREE.MathUtils.clamp((raw - 0.46) / 0.16, 0, 1))
    const tG = easeInOutCubic(THREE.MathUtils.clamp((raw - 0.62) / 0.38, 0, 1))

    partM.geometry.setDrawRange(0, Math.floor(tM * partM.tubularSegs) * RADIAL_SEGS * 6)
    partG.geometry.setDrawRange(0, Math.floor(tG * partG.tubularSegs) * RADIAL_SEGS * 6)

    capMStart.visible = tM > 0.005
    capMEnd.visible = tM >= 1
    capGJoint.visible = tG > 0.005 // G junction: show from the first G segment

    if (raw > 0.002 && raw < 1) {
      tipCap.visible = true
      const tipPos =
        raw <= 0.46
          ? pathM.getPointAt(tM)
          : raw <= 0.62
            ? pathReturn.getPointAt(tReturn)
            : pathG.getPointAt(tG)
      tipCap.position.copy(tipPos)
      tracerLight.position.set(tipPos.x, tipPos.y, 0.45)
      tracerLight.intensity = 2.8
    } else {
      tipCap.visible = false
      tracerLight.intensity = 0
      capGEnd.visible = raw >= 1
    }

    // Camera sweep
    const camT = easeOutQuart(Math.min(elapsed / (TRACE_DURATION + 0.4), 1))
    camera.position.lerpVectors(CAM_START, CAM_END, camT)
    camera.lookAt(0, 0, 0)

    // Glow pulse after trace
    if (elapsed >= TRACE_DURATION) {
      const glowT = Math.min((elapsed - TRACE_DURATION) / GLOW_DURATION, 1)
      const pulse = Math.sin(glowT * Math.PI)
      const settled = easeOutQuart(glowT)
      // Peak bloom ≈ 1.2, matching the prototype's pulse (not blown out).
      bloomPass.strength = 0.25 + pulse * 0.75 + settled * 0.2
      const emissiveVal = 0.08 + pulse * 0.55 + settled * 0.12
      for (const m of emissiveTargets) m.emissiveIntensity = emissiveVal
    }

    composer.render()
  }

  const onVisibility = () => {
    if (!document.hidden && playing) {
      // rebase start time so the animation doesn't jump
      startTime = performance.now() - frozenElapsed
    }
  }
  let frozenElapsed = 0

  document.addEventListener('visibilitychange', onVisibility)

  const onResize = () => {
    camera.aspect = container.clientWidth / container.clientHeight
    camera.updateProjectionMatrix()
    renderer.setSize(container.clientWidth, container.clientHeight)
    composer.setSize(container.clientWidth, container.clientHeight)
  }
  window.addEventListener('resize', onResize)

  return {
    ready,
    canvas: renderer.domElement,

    playTrace(): Promise<void> {
      if (disposed) return Promise.resolve()
      playing = true
      resetDrawState()
      startTime = performance.now()
      return new Promise((resolve) => {
        const stop = () => {
          frozenElapsed = TRACE_DURATION + GLOW_DURATION
          playing = false
          traceResolve = null
          resolve()
        }
        traceResolve = stop
        const totalMs = (TRACE_DURATION + GLOW_DURATION) * 1000
        const check = () => {
          if (disposed || !traceResolve) return
          if (performance.now() - startTime >= totalMs) stop()
          else setTimeout(check, 100)
        }
        cancelAnimationFrame(rafId)
        rafId = requestAnimationFrame(animate)
        setTimeout(check, totalMs + 50)
      })
    },

    interrupt(): void {
      // Freeze the current frame (open phase tweens the static group) and
      // resolve playTrace() so the orchestrator can move on immediately.
      cancelAnimationFrame(rafId)
      traceResolve?.()
    },

    getLogoGroup: () => logoGroup,

    getCamera: () => camera,

    screenToWorldOnPlane(clientX: number, clientY: number): { x: number; y: number } {
      const v = new THREE.Vector3(
        (clientX / container.clientWidth) * 2 - 1,
        -(clientY / container.clientHeight) * 2 + 1,
        0.5,
      ).unproject(camera)
      const dir = v.sub(camera.position).normalize()
      const t = -camera.position.z / dir.z
      const p = camera.position.clone().add(dir.multiplyScalar(t))
      return { x: p.x, y: p.y }
    },

    dispose(): void {
      if (disposed) return
      disposed = true
      cancelAnimationFrame(rafId)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('resize', onResize)
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          obj.geometry.dispose()
          const mat = obj.material as THREE.Material | THREE.Material[]
          if (Array.isArray(mat)) mat.forEach((m) => m.dispose())
          else mat.dispose()
        }
      })
      composer.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}
