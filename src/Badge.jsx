import { useEffect, useRef } from 'react'
import './Badge.css'

const defaults = { name: 'NATTAPON SAENGKHIAO', role: 'DEVELOPER' }
const PHYSICS_SPEED = 2.8
const STRAP_PRINT = { logo: 'F', name: 'Nattapon', repeat: 512 }
const STRAP_TEXTURE_SCALE = 4
const AUTO_FLIP_INTERVAL = 20 // รออยู่ด้านหน้ากี่วินาทีก่อนพลิกโชว์ด้านหลัง (เวลาจริง)
const AUTO_FLIP_HOLD = 1.5 // ระยะเวลารวมตอนหันหลัง (หมุนไป ~0.5 วิ + ค้างให้เห็น ~1.1 วิ)
const RETRACT_VISIBLE_RATIO = 1 / 3 // สัดส่วนด้านล่างบัตรที่โผล่ให้เห็นตอนเก็บ (1/3)
const RETRACT_PULL_DURATION = 0.42  // วินาทีตอนดึงบัตรขึ้นสุดด้านบน
const RETRACT_SETTLE_DURATION = 0.55 // วินาทีตอนหย่อนลงมาหยุดโชว์ 1/3

const vector = {
  add: (a, b) => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z }),
  sub: (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z }),
  mul: (a, scale) => ({ x: a.x * scale, y: a.y * scale, z: a.z * scale }),
  dot: (a, b) => a.x * b.x + a.y * b.y + a.z * b.z,
  cross: (a, b) => ({
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  }),
  length: (a) => Math.hypot(a.x, a.y, a.z),
}

const quaternion = {
  normalize: (q) => {
    const length = Math.hypot(q.x, q.y, q.z, q.w)
    return length > 1e-8
      ? { x: q.x / length, y: q.y / length, z: q.z / length, w: q.w / length }
      : { x: 0, y: 0, z: 0, w: 1 }
  },
  multiply: (a, b) => ({
    w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
    x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
    y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
    z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
  }),
  axisAngle: (axis, angle) => {
    const half = angle / 2
    const sine = Math.sin(half)
    return { x: axis.x * sine, y: axis.y * sine, z: axis.z * sine, w: Math.cos(half) }
  },
  rotate: (q, point) => {
    const axis = { x: q.x, y: q.y, z: q.z }
    const first = vector.cross(axis, point)
    const second = vector.cross(axis, first)
    return {
      x: point.x + 2 * (q.w * first.x + second.x),
      y: point.y + 2 * (q.w * first.y + second.y),
      z: point.z + 2 * (q.w * first.z + second.z),
    }
  },
  matrix: (q) => {
    const { x, y, z, w } = q
    const xx = x * x
    const yy = y * y
    const zz = z * z
    const xy = x * y
    const xz = x * z
    const yz = y * z
    const wx = w * x
    const wy = w * y
    const wz = w * z
    return [
      1 - 2 * (yy + zz), 2 * (xy + wz), 2 * (xz - wy), 0,
      2 * (xy - wz), 1 - 2 * (xx + zz), 2 * (yz + wx), 0,
      2 * (xz + wy), 2 * (yz - wx), 1 - 2 * (xx + yy), 0,
      0, 0, 0, 1,
    ]
  },
}

/* === ไอคอน/กราฟิกตกแต่งสไตล์ Industrial Dark Monochrome === */
function ShieldEmblem({ className }) {
  return (
    <svg className={className} viewBox="0 0 48 54" fill="none" aria-hidden="true">
      <path d="M24 3 43 10v16c0 12-7.8 20.4-19 25C12.8 46.4 5 38 5 26V10L24 3Z" fill="#17181b" stroke="currentColor" strokeWidth="2.4" />
      <path d="M24 8 38 13.2V26c0 9-5.6 15.6-14 19.4C15.6 41.6 10 35 10 26V13.2L24 8Z" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
      <path d="m14 27 10 8 10-8M16 32l8 6.5 8-6.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m24 14 1.6 3.3 3.6.5-2.6 2.5.6 3.6-3.2-1.7-3.2 1.7.6-3.6-2.6-2.5 3.6-.5L24 14Z" fill="currentColor" />
    </svg>
  )
}

function ReticleIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <path d="M4 13V4h9M27 4h9v9M36 27v9h-9M13 36H4v-9" stroke="currentColor" strokeWidth="2.6" />
      <rect x="11" y="11" width="18" height="18" stroke="currentColor" strokeWidth="1.6" strokeDasharray="4 2" />
      <path d="M13 27 27 13M20 9v4M20 27v4M9 20h4M27 20h4" stroke="currentColor" strokeWidth="1.4" opacity="0.75" />
    </svg>
  )
}

function CircuitDecoration({ className }) {
  return (
    <svg className={className} viewBox="0 0 150 56" fill="none" aria-hidden="true">
      <path d="M0 10h42l10 10h34M0 24h28l8 8h58l8-8h48M0 38h52l10-10h24M0 49h36l12-12h40l8 8h54M72 0v12l8 8" stroke="currentColor" strokeWidth="1.15" />
      <circle cx="86" cy="20" r="2.2" fill="#0d0e10" stroke="currentColor" strokeWidth="1.15" />
      <circle cx="86" cy="28" r="2.2" fill="#0d0e10" stroke="currentColor" strokeWidth="1.15" />
      <circle cx="102" cy="24" r="2.2" fill="#0d0e10" stroke="currentColor" strokeWidth="1.15" />
      <circle cx="52" cy="37" r="2" fill="currentColor" />
      <circle cx="96" cy="45" r="2" fill="#0d0e10" stroke="currentColor" strokeWidth="1.15" />
      <circle cx="28" cy="24" r="1.8" fill="currentColor" />
    </svg>
  )
}

function BarcodeDecoration() {
  return (
    <svg viewBox="0 0 180 34" preserveAspectRatio="none" aria-hidden="true">
      <path
        fill="#e6e4dc"
        d="M0 0h3v34H0zm5 0h1.5v34H5zm4 0h4v34H9zm7 0h2v34h-2zm5 0h1.5v34H21zm4 0h5v34h-5zm8 0h2v34h-2zm5 0h3v34h-3zm6 0h1.5v34H44zm4 0h4v34h-4zm7 0h2.5v34H55zm6 0h1.5v34H61zm5 0h3v34h-3zm6 0h5v34h-5zm8 0h2v34h-2zm5 0h1.5v34H85zm5 0h4v34h-4zm7 0h2v34h-2zm5 0h3v34h-3zm6 0h1.5v34H108zm5 0h5v34h-5zm8 0h2v34h-2zm5 0h3.5v34H126zm6 0h1.5v34H132zm5 0h4v34h-4zm7 0h2v34h-2zm5 0h3v34h-3zm6 0h1.5v34H155zm5 0h4v34h-4zm7 0h2.5v34H167zm6 0h2v34h-2zm4 0h3v34h-3z"
      />
    </svg>
  )
}

export default function Badge({ retracted = false }) {
  const stageRef = useRef(null)
  const cardRef = useRef(null)
  const backCanvasRef = useRef(null)
  const frontCanvasRef = useRef(null)
  const shadowRef = useRef(null)
  const frontGlareRef = useRef(null)
  const backGlareRef = useRef(null)
  const setRetractedRef = useRef(null)
  useEffect(() => {
    const stage = stageRef.current
    const cardElement = cardRef.current
    const backCanvas = backCanvasRef.current
    const frontCanvas = frontCanvasRef.current
    const shadow = shadowRef.current
    const frontGlare = frontGlareRef.current
    const backGlare = backGlareRef.current
    if (!stage || !cardElement || !backCanvas || !frontCanvas || !shadow || !frontGlare || !backGlare) return undefined

    const backContext = backCanvas.getContext('2d')
    const frontContext = frontCanvas.getContext('2d')
    if (!backContext || !frontContext) throw new Error('The browser could not create a 2D canvas context.')

    const strapTexture = document.createElement('canvas')
    strapTexture.width = 104
    strapTexture.height = STRAP_PRINT.repeat * 2
    const textureContext = strapTexture.getContext('2d')
    if (!textureContext) throw new Error('The browser could not create the lanyard texture.')
    const textureWidth = strapTexture.width
    const textureHeight = strapTexture.height

    textureContext.fillStyle = '#17191d'
    textureContext.fillRect(0, 0, textureWidth, textureHeight)
    const fabricLight = textureContext.createLinearGradient(0, 0, textureWidth, 0)
    fabricLight.addColorStop(0, '#0c0d10')
    fabricLight.addColorStop(0.12, '#202227')
    fabricLight.addColorStop(0.5, '#2a2c31')
    fabricLight.addColorStop(0.88, '#202227')
    fabricLight.addColorStop(1, '#0c0d10')
    textureContext.fillStyle = fabricLight
    textureContext.fillRect(0, 0, textureWidth, textureHeight)

    textureContext.lineWidth = 1
    for (let y = -textureWidth; y < textureHeight + textureWidth; y += 4) {
      textureContext.strokeStyle = 'rgba(255,255,255,0.10)'
      textureContext.beginPath()
      textureContext.moveTo(0, y)
      textureContext.lineTo(textureWidth, y + textureWidth)
      textureContext.stroke()
      textureContext.strokeStyle = 'rgba(0,0,0,0.26)'
      textureContext.beginPath()
      textureContext.moveTo(0, y + textureWidth)
      textureContext.lineTo(textureWidth, y)
      textureContext.stroke()
    }
    textureContext.fillStyle = 'rgba(255,255,255,0.48)'
    textureContext.fillRect(3, 0, 2, textureHeight)
    textureContext.fillStyle = 'rgba(0,0,0,0.72)'
    textureContext.fillRect(textureWidth - 5, 0, 2, textureHeight)
    textureContext.fillStyle = 'rgba(255,255,255,0.20)'
    textureContext.fillRect(textureWidth - 3, 0, 1, textureHeight)

    for (let y = STRAP_PRINT.repeat / 2; y < textureHeight; y += STRAP_PRINT.repeat) {
      textureContext.save()
      textureContext.translate(textureWidth / 2, y)
      textureContext.rotate(Math.PI / 2)
      textureContext.strokeStyle = '#f8fafc'
      textureContext.lineWidth = 4
      textureContext.beginPath()
      textureContext.arc(29, 0, 25, 0, Math.PI * 2)
      textureContext.stroke()
      textureContext.fillStyle = '#f8fafc'
      textureContext.font = 'italic 700 38px Arial, sans-serif'
      textureContext.textAlign = 'center'
      textureContext.textBaseline = 'middle'
      textureContext.fillText(STRAP_PRINT.logo, 29, 1)
      textureContext.font = '700 43px Arial, sans-serif'
      textureContext.textAlign = 'left'
      textureContext.fillText(STRAP_PRINT.name, 64, 1)
      textureContext.restore()
    }

    const state = {
      width: 0,
      height: 0,
      canvasOffsetX: 0,
      dpr: 1,
      focal: 1050,
      originX: 0,
      originY: 0,
      canvasOffsetY: 0,
      cardWidth: 268,
      cardHeight: 398,
      anchor: { x: 0, y: 0, z: 0 },
      strapLength: 280,
      holeOffset: { x: 0, y: -178, z: 0 },
      position: { x: 0, y: 0, z: 0 },
      velocity: { x: 0, y: 0, z: 0 },
      rotation: quaternion.axisAngle({ x: 0, y: 1, z: 0 }, 0.24),
      spin: { x: 0, y: 0, z: 0 },
      flipAngle: 0,
      flipTarget: 0,
      autoFlip: { timer: 0, peeking: false },
      retract: {
        active: false,
        phase: 'idle', // 'idle' | 'pulling' | 'settling' | 'parked'
        releasing: false,
        timer: 0,
        startX: 0,
        startY: 0,
        startZ: 0,
        startFlip: 0,
        startYaw: 0,
        startRot: { x: 0, y: 0, z: 0, w: 1 },
      },
      nodes: [],
      stretch: 0,
      unwrappedYaw: 0.24,
      previousYaw: 0.24,
      clock: 0,
      lastTime: 0,
      frame: 0,
      visible: false,
      destroyed: false,
      drag: {
        active: false,
        pointerId: null,
        startPointer: { x: 0, y: 0 },
        moved: false,
        localPoint: { x: 0, y: 0, z: 0 },
        target: { x: 0, y: 0, z: 0 },
        lastPointer: { x: 0, y: 0 },
        lastPointerTime: 0,
        pointerVelocity: { x: 0, y: 0, z: 0 },
      },
    }

    const getCardRotation = () => quaternion.normalize(quaternion.multiply(
      state.rotation,
      quaternion.axisAngle({ x: 0, y: 1, z: 0 }, state.flipAngle),
    ))

    const getHoleWorld = () => vector.add(
      state.position,
      quaternion.rotate(getCardRotation(), state.holeOffset),
    )

    const getClampWorld = () => vector.add(
      getHoleWorld(),
      quaternion.rotate(getCardRotation(), { x: 0, y: -43, z: 0 }),
    )

    const getParkedY = () => (
      state.anchor.y + state.cardHeight * RETRACT_VISIBLE_RATIO - state.cardHeight / 2
    )

    const syncStraightStrap = () => {
      const clamp = getClampWorld()
      state.nodes = Array.from({ length: 6 }, (_, index) => {
        const t = index / 5
        return {
          position: {
            x: state.anchor.x + (clamp.x - state.anchor.x) * t,
            y: state.anchor.y + (clamp.y - state.anchor.y) * t,
            z: state.anchor.z + (clamp.z - state.anchor.z) * t,
          },
          velocity: { x: 0, y: 0, z: 0 },
        }
      })
    }

    const toggleFlip = () => {
      state.flipTarget = state.flipTarget < Math.PI / 2 ? Math.PI : 0
      state.autoFlip.peeking = false
      state.autoFlip.timer = 0
      state.spin.y = 0
      cardElement.setAttribute('aria-pressed', String(state.flipTarget > 0))
    }

    const project = (point) => {
      const depth = Math.max(120, state.focal - point.z)
      const scale = state.focal / depth
      return {
        x: state.originX + (point.x - state.originX) * scale,
        y: state.originY + (point.y - state.originY) * scale,
        scale,
      }
    }

    const pointFromPointer = (x, y, z) => {
      const bounds = stage.getBoundingClientRect()
      const scale = state.focal / Math.max(120, state.focal - z)
      return {
        x: state.originX + (x - bounds.left - state.originX) / scale,
        y: state.originY + (y - bounds.top - state.originY) / scale,
        z,
      }
    }

    const sizeStage = (initialize = false) => {
      const bounds = stage.getBoundingClientRect()
      if (!bounds.width || !bounds.height) return

      const viewportWidth = window.innerWidth
      const mobile = viewportWidth <= 960
      const oldOriginX = state.originX
      const oldOriginY = state.originY
      const oldAnchorY = state.anchor.y
      state.width = bounds.width
      state.height = bounds.height
      state.canvasOffsetX = bounds.left
      state.dpr = Math.min(window.devicePixelRatio || 1, 2)
      state.cardWidth = viewportWidth <= 520 ? 238 : mobile ? 271 : 325
      state.cardHeight = viewportWidth <= 520 ? 351 : mobile ? 402 : 482
      state.originX = state.width * 0.5
      state.originY = mobile ? state.height * 0.34 : state.height * 0.52
      state.focal = Math.max(760, Math.min(1250, viewportWidth * 0.85))
      state.canvasOffsetY = Math.max(0, Math.round(bounds.top + window.scrollY))
      state.anchor = { x: state.originX, y: -state.canvasOffsetY, z: 0 }
      state.strapLength = (mobile
        ? Math.max(150, state.height * 0.26)
        : Math.max(255, state.height * 0.35)) * 0.9
      state.holeOffset = { x: 0, y: -(state.cardHeight / 2 - 21), z: 0 }
        if (!initialize && state.nodes.length) {
        if (state.retract.phase === 'parked') {
          state.position = { x: state.originX, y: getParkedY(), z: 0 }
          syncStraightStrap()
        } else {
          const shiftX = state.originX - oldOriginX
          const shiftY = state.originY - oldOriginY + state.anchor.y - oldAnchorY
          state.position.x += shiftX
          state.position.y += shiftY
          if (state.retract.active) {
            state.retract.startX += shiftX
            state.retract.startY += shiftY
          }
          state.nodes.forEach((node) => {
            node.position.x += shiftX
            node.position.y += shiftY
          })
        }
      }

      stage.style.setProperty('--id-card-width', `${state.cardWidth}px`)
      stage.style.setProperty('--id-card-height', `${state.cardHeight}px`)
      stage.style.setProperty('--id-card-depth', `${mobile ? 6 : 7}px`)
      stage.style.setProperty('--lanyard-focal', `${state.focal}px`)
      stage.style.setProperty('--lanyard-origin', `${state.originX}px ${state.originY}px`)

      for (const canvas of [backCanvas, frontCanvas]) {
        canvas.width = Math.floor(window.innerWidth * state.dpr)
        canvas.height = Math.floor((state.height + state.canvasOffsetY) * state.dpr)
        canvas.style.left = `${-state.canvasOffsetX}px`
        canvas.style.width = `${window.innerWidth}px`
        canvas.style.top = `${-state.canvasOffsetY}px`
        canvas.style.height = `${state.height + state.canvasOffsetY}px`
      }

      if (initialize || state.nodes.length === 0) {
        const startHoleY = state.anchor.y + state.strapLength * 0.58
        state.position = {
          x: state.originX + 26,
          y: startHoleY - state.holeOffset.y,
          z: 24,
        }
        state.velocity = { x: -35, y: 120, z: 0 }
        state.rotation = quaternion.normalize(quaternion.multiply(
          quaternion.axisAngle({ x: 0, y: 1, z: 0 }, 0.38),
          quaternion.axisAngle({ x: 0, y: 0, z: 1 }, -0.09),
        ))
        state.spin = { x: 0.4, y: -1.1, z: 0.3 }
        state.unwrappedYaw = 0.38
        state.previousYaw = 0.38
        const hole = getClampWorld()
        state.nodes = Array.from({ length: 6 }, (_, index) => {
          const t = index / 5
          return {
            position: {
              x: state.anchor.x + (hole.x - state.anchor.x) * t,
              y: state.anchor.y + (hole.y - state.anchor.y) * t,
              z: state.anchor.z + (hole.z - state.anchor.z) * t,
            },
            velocity: { x: 0, y: 0, z: 0 },
          }
        })
      }
    }

    const pointerDown = (event) => {
      if (state.retract.active) return
      if (event.pointerType === 'mouse' && event.button !== 0) return
      event.preventDefault()
      const pointer = pointFromPointer(event.clientX, event.clientY, state.position.z)
      const relative = vector.sub(pointer, state.position)
      const inverse = {
        x: -state.rotation.x,
        y: -state.rotation.y,
        z: -state.rotation.z,
        w: state.rotation.w,
      }
      const local = quaternion.rotate(inverse, relative)
      state.drag.active = true
      state.drag.pointerId = event.pointerId
      state.drag.startPointer = { x: event.clientX, y: event.clientY }
      state.drag.moved = false
      state.drag.localPoint = {
        x: Math.max(-state.cardWidth * 0.48, Math.min(state.cardWidth * 0.48, local.x)),
        y: Math.max(-state.cardHeight * 0.48, Math.min(state.cardHeight * 0.48, local.y)),
        z: 0,
      }
      state.drag.target = pointFromPointer(event.clientX, event.clientY, Math.min(130, state.position.z + 52))
      state.drag.lastPointer = { x: event.clientX, y: event.clientY }
      state.drag.lastPointerTime = event.timeStamp
      state.drag.pointerVelocity = { x: 0, y: 0, z: 0 }
      cardElement.classList.add('is-dragging')
      cardElement.setPointerCapture(event.pointerId)
    }

    const pointerMove = (event) => {
      if (!state.drag.active || event.pointerId !== state.drag.pointerId) return
      if (Math.hypot(
        event.clientX - state.drag.startPointer.x,
        event.clientY - state.drag.startPointer.y,
      ) > 8) state.drag.moved = true
      const elapsed = Math.max(8, event.timeStamp - state.drag.lastPointerTime)
      state.drag.pointerVelocity = {
        x: ((event.clientX - state.drag.lastPointer.x) / elapsed) * 1000,
        y: ((event.clientY - state.drag.lastPointer.y) / elapsed) * 1000,
        z: 0,
      }
      state.drag.lastPointer = { x: event.clientX, y: event.clientY }
      state.drag.lastPointerTime = event.timeStamp
      state.drag.target = pointFromPointer(event.clientX, event.clientY, 58)
    }

    const finishDrag = (event) => {
      if (!state.drag.active || (event && event.pointerId !== state.drag.pointerId)) return
      const wasMoved = state.drag.moved
      state.drag.active = false
      cardElement.classList.remove('is-dragging')
      if (wasMoved) {
        if (state.stretch > 0.14) {
          const strength = Math.min(2.2, state.stretch)
          const side = state.drag.localPoint.x / (state.cardWidth * 0.5)
          const flick = Math.abs(state.drag.pointerVelocity.x) > 90
            ? Math.sign(state.drag.pointerVelocity.x)
            : side >= 0 ? 1 : -1
          state.spin.y += (4.8 + strength * 5.2) * flick + side * 2.4
          state.spin.x += strength * 2.6 * (side * 0.4 + 0.6)
          state.spin.z -= flick * strength * 1.4
        }
      } else if (event?.type === 'pointerup') {
        toggleFlip()
      }
    }

    const keyDown = (event) => {
      if (state.retract.active) return
      if (event.key !== 'Enter' && event.key !== ' ') return
      event.preventDefault()
      toggleFlip()
    }

    cardElement.addEventListener('pointerdown', pointerDown)
    cardElement.addEventListener('keydown', keyDown)
    window.addEventListener('pointermove', pointerMove)
    window.addEventListener('pointerup', finishDrag)
    window.addEventListener('pointercancel', finishDrag)

    const addForceAtPoint = (force, point) => {
      const arm = vector.sub(point, state.position)
      const torque = vector.cross(arm, force)
      const inverse = {
        x: -state.rotation.x,
        y: -state.rotation.y,
        z: -state.rotation.z,
        w: state.rotation.w,
      }
      const localTorque = quaternion.rotate(inverse, torque)
      const angularDelta = {
        x: localTorque.x / 12000,
        y: localTorque.y / 6500,
        z: localTorque.z / 16000,
      }
      return quaternion.rotate(state.rotation, angularDelta)
    }

    const simulate = (delta) => {
      const steps = 8
      const step = delta / steps
      const gravity = 1480
      for (let index = 0; index < steps; index += 1) {
        state.clock += step
        const breeze = state.drag.active ? { x: 0, z: 0 } : {
          x: Math.sin(state.clock * 0.9) * 26 + Math.sin(state.clock * 2.1) * 10,
          z: Math.cos(state.clock * 0.72) * 18,
        }
        const hole = getHoleWorld()
        const anchorToHole = vector.sub(hole, state.anchor)
        const distance = vector.length(anchorToHole)
        const direction = distance > 1e-4
          ? vector.mul(anchorToHole, 1 / distance)
          : { x: 0, y: 1, z: 0 }
        const stretch = Math.max(0, distance - state.strapLength)
        state.stretch = stretch / Math.max(1, state.strapLength)

        if (state.retract.releasing && hole.y >= state.anchor.y + state.strapLength * 0.58) {
          state.retract.releasing = false
        }
        let force = { x: breeze.x, y: gravity, z: breeze.z }
        if (stretch > 0) {
          const spring = 22
          const damping = 2.4
          const holeVelocity = vector.add(
            state.velocity,
            vector.cross(state.spin, vector.sub(hole, state.position)),
          )
          const radialVelocity = vector.dot(holeVelocity, direction)
          const magnitude = Math.max(0, spring * stretch + damping * radialVelocity)
          const strapForce = vector.mul(direction, -magnitude)
          force = vector.add(force, strapForce)
          state.spin = vector.add(
            state.spin,
            vector.mul(addForceAtPoint(strapForce, hole), step),
          )
        }

        if (state.drag.active) {
          const grabPoint = vector.add(
            state.position,
            quaternion.rotate(state.rotation, state.drag.localPoint),
          )
          const difference = vector.sub(state.drag.target, grabPoint)
          const grabVelocity = vector.add(
            state.velocity,
            vector.cross(state.spin, vector.sub(grabPoint, state.position)),
          )
          const grabForce = {
            x: difference.x * 62 - grabVelocity.x * 9.2,
            y: difference.y * 62 - grabVelocity.y * 9.2,
            z: difference.z * 62 - grabVelocity.z * 9.2,
          }
          force = vector.add(force, grabForce)
          state.spin = vector.add(
            state.spin,
            vector.mul(addForceAtPoint(grabForce, grabPoint), step),
          )
        }

        const normal = quaternion.rotate(state.rotation, { x: 0, y: 0, z: 1 })
        const normalSpeed = vector.dot(state.velocity, normal)
        const normalVelocity = vector.mul(normal, normalSpeed)
        const tangentVelocity = vector.sub(state.velocity, normalVelocity)
        force = vector.add(
          force,
          vector.add(vector.mul(normalVelocity, -1.85), vector.mul(tangentVelocity, -0.45)),
        )

        const rawYaw = Math.atan2(normal.x, normal.z)
        let yawDelta = rawYaw - state.previousYaw
        if (yawDelta > Math.PI) yawDelta -= Math.PI * 2
        if (yawDelta < -Math.PI) yawDelta += Math.PI * 2
        state.unwrappedYaw += yawDelta
        state.previousYaw = rawYaw
        state.spin.y += -state.unwrappedYaw * (state.drag.active ? 0.15 : 0.42) * step

        state.velocity = vector.add(state.velocity, vector.mul(force, step))
        if (state.retract.releasing) {
          state.velocity.y = Math.min(state.velocity.y, 480)
        }
        state.position = vector.add(state.position, vector.mul(state.velocity, step))

        const damping = Math.exp(-step * (state.drag.active ? 3.2 : 1.15))
        state.spin.x *= damping
        state.spin.y *= Math.exp(-step * (state.drag.active ? 2.8 : 0.72))
        state.spin.z *= damping
        const spin = state.spin
        const q = state.rotation
        state.rotation = quaternion.normalize({
          x: q.x + 0.5 * (spin.x * q.w + spin.y * q.z - spin.z * q.y) * step,
          y: q.y + 0.5 * (spin.y * q.w + spin.z * q.x - spin.x * q.z) * step,
          z: q.z + 0.5 * (spin.z * q.w + spin.x * q.y - spin.y * q.x) * step,
          w: q.w + 0.5 * (-spin.x * q.x - spin.y * q.y - spin.z * q.z) * step,
        })

        const strapEnd = getClampWorld()
        state.nodes[0].position = { ...state.anchor }
        state.nodes[state.nodes.length - 1].position = { ...strapEnd }
        const segmentLength = Math.max(20, (state.strapLength - 14) / (state.nodes.length - 1))
        for (let nodeIndex = 1; nodeIndex < state.nodes.length - 1; nodeIndex += 1) {
          const node = state.nodes[nodeIndex]
          node.velocity.y += gravity * 0.35 * step
          node.velocity = vector.mul(node.velocity, Math.exp(-step * 4.5))
          node.position = vector.add(node.position, vector.mul(node.velocity, step))
        }
        for (let iteration = 0; iteration < 4; iteration += 1) {
          for (let nodeIndex = 0; nodeIndex < state.nodes.length - 1; nodeIndex += 1) {
            const first = state.nodes[nodeIndex]
            const second = state.nodes[nodeIndex + 1]
            const segment = vector.sub(second.position, first.position)
            const length = vector.length(segment)
            if (length < 1e-4) continue
            const correction = vector.mul(
              segment,
              ((length - segmentLength) / length) * 0.58,
            )
            if (nodeIndex === 0) {
              second.position = vector.sub(second.position, correction)
            } else if (nodeIndex === state.nodes.length - 2) {
              first.position = vector.add(first.position, correction)
            } else {
              first.position = vector.add(first.position, vector.mul(correction, 0.5))
              second.position = vector.sub(second.position, vector.mul(correction, 0.5))
            }
          }
        }
      }
    }

    const sampleStrap = (points, count) => {
      const samples = []
      for (let index = 0; index <= count; index += 1) {
        const t = (index / count) * (points.length - 1)
        const segmentIndex = Math.min(points.length - 2, Math.floor(t))
        const localT = t - segmentIndex
        const p0 = points[Math.max(0, segmentIndex - 1)]
        const p1 = points[segmentIndex]
        const p2 = points[segmentIndex + 1]
        const p3 = points[Math.min(points.length - 1, segmentIndex + 2)]
        const t2 = localT * localT
        const t3 = t2 * localT
        const interpolate = (key) => 0.5 * (
          2 * p1[key]
          + (-p0[key] + p2[key]) * localT
          + (2 * p0[key] - 5 * p1[key] + 4 * p2[key] - p3[key]) * t2
          + (-p0[key] + 3 * p1[key] - 3 * p2[key] + p3[key]) * t3
        )
        samples.push({ x: interpolate('x'), y: interpolate('y'), z: interpolate('z') })
      }
      return samples
    }

    const renderStrap = () => {
      for (const context of [backContext, frontContext]) {
        context.setTransform(1, 0, 0, 1, 0, 0)
        context.clearRect(0, 0, context.canvas.width, context.canvas.height)
        context.setTransform(
          state.dpr,
          0,
          0,
          state.dpr,
          state.canvasOffsetX * state.dpr,
          state.canvasOffsetY * state.dpr,
        )
      }

      const samples = sampleStrap(state.nodes.map((node) => node.position), 44)
      const ribbonWidth = (state.cardWidth <= 238 ? 38.016 : 44.928) / Math.sqrt(1 + state.stretch * 0.48)
      const glow = Math.min(1, state.stretch * 0.9)
      const strapYaw = state.unwrappedYaw + state.flipAngle
      const ribbonSegments = []
      let textureDistance = 0
      for (let index = 0; index < samples.length - 1; index += 1) {
        const t0 = index / (samples.length - 1)
        const t1 = (index + 1) / (samples.length - 1)
        const first = samples[index]
        const second = samples[index + 1]
        const twist0 = strapYaw * t0
        const twist1 = strapYaw * t1
        const left0 = project({
          x: first.x - Math.cos(twist0) * ribbonWidth / 2,
          y: first.y,
          z: first.z + Math.sin(twist0) * ribbonWidth / 2,
        })
        const right0 = project({
          x: first.x + Math.cos(twist0) * ribbonWidth / 2,
          y: first.y,
          z: first.z - Math.sin(twist0) * ribbonWidth / 2,
        })
        const left1 = project({
          x: second.x - Math.cos(twist1) * ribbonWidth / 2,
          y: second.y,
          z: second.z + Math.sin(twist1) * ribbonWidth / 2,
        })
        const right1 = project({
          x: second.x + Math.cos(twist1) * ribbonWidth / 2,
          y: second.y,
          z: second.z - Math.sin(twist1) * ribbonWidth / 2,
        })
        const segmentLength = Math.max(1, vector.length(vector.sub(second, first)) * STRAP_TEXTURE_SCALE)
        ribbonSegments.push({ left0, right0, left1, right1, textureStart: textureDistance, textureLength: segmentLength })
        textureDistance += segmentLength
        const facing = Math.cos((twist0 + twist1) / 2)
        const brightness = 0.25 + 0.75 * Math.abs(facing)
        const base = facing < 0 ? 18 : 26
        const light = facing < 0 ? 18 : 28
        const luminance = Math.round(base + brightness * light + glow * 12)

        backContext.fillStyle = `rgb(${luminance}, ${luminance + 3}, ${luminance + 10})`
        backContext.beginPath()
        backContext.moveTo(left0.x, left0.y)
        backContext.lineTo(right0.x, right0.y)
        backContext.lineTo(right1.x, right1.y)
        backContext.lineTo(left1.x, left1.y)
        backContext.closePath()
        backContext.fill()
        backContext.strokeStyle = glow > 0.25
          ? `rgba(96, 165, 250, ${0.14 + glow * 0.36})`
          : 'rgba(255, 255, 255, 0.12)'
        backContext.lineWidth = 1
        backContext.beginPath()
        backContext.moveTo(left0.x, left0.y)
        backContext.lineTo(left1.x, left1.y)
        backContext.moveTo(right0.x, right0.y)
        backContext.lineTo(right1.x, right1.y)
        backContext.stroke()
      }

      const drawTexturedSegment = (context, segment) => {
        const { left0, right0, left1, right1, textureStart, textureLength } = segment
        const center0 = { x: (left0.x + right0.x) / 2, y: (left0.y + right0.y) / 2 }
        const center1 = { x: (left1.x + right1.x) / 2, y: (left1.y + right1.y) / 2 }
        const acrossX = (right0.x - left0.x) / textureWidth
        const acrossY = (right0.y - left0.y) / textureWidth
        const alongX = (center1.x - center0.x) / textureLength
        const alongY = (center1.y - center0.y) / textureLength
        context.save()
        context.beginPath()
        context.moveTo(left0.x, left0.y)
        context.lineTo(right0.x, right0.y)
        context.lineTo(right1.x, right1.y)
        context.lineTo(left1.x, left1.y)
        context.closePath()
        context.clip()
        context.transform(acrossX, acrossY, alongX, alongY, left0.x, left0.y)

        let sourceY = textureStart % textureHeight
        let destinationY = 0
        let remaining = textureLength
        while (remaining > 0) {
          const chunk = Math.min(remaining, textureHeight - sourceY)
          context.drawImage(
            strapTexture,
            0,
            sourceY,
            textureWidth,
            chunk,
            0,
            destinationY,
            textureWidth,
            chunk,
          )
          remaining -= chunk
          destinationY += chunk
          sourceY = 0
        }
        context.restore()
      }

      ribbonSegments.forEach((segment) => drawTexturedSegment(backContext, segment))
      ribbonSegments.slice(-4).forEach((segment) => drawTexturedSegment(frontContext, segment))

const strapEndWorld = samples[samples.length - 1]
      const previousWorld = samples[samples.length - 2]
      const strapEnd = project(strapEndWorld)
      const scale = strapEnd.scale
      const hwScale = state.cardWidth <= 238 ? 0.86 : 1

      const tangentRaw = vector.sub(strapEndWorld, previousWorld)
      const tangentWorld = vector.mul(tangentRaw, 1 / Math.max(1e-4, vector.length(tangentRaw)))
      const strapTwist = state.unwrappedYaw + state.flipAngle
      const widthAxis = { x: Math.cos(strapTwist), y: 0, z: -Math.sin(strapTwist) }
      const clampNormalRaw = vector.cross(widthAxis, tangentWorld)
      const clampNormal = vector.mul(clampNormalRaw, 1 / Math.max(1e-4, vector.length(clampNormalRaw)))
      const motionEnergy = Math.min(1, vector.length(state.spin) * 0.12 + state.stretch * 0.35)
      const clampWobble = Math.max(-0.18, Math.min(0.18,
        state.spin.x * 0.015
          + state.spin.z * 0.012
          + Math.sin(state.clock * 14) * 0.025 * motionEnergy))
      const clampWobbleRotation = quaternion.axisAngle(clampNormal, clampWobble)
      const clampWidthAxis = quaternion.rotate(clampWobbleRotation, widthAxis)
      const clampTangentAxis = quaternion.rotate(clampWobbleRotation, tangentWorld)
      const hardwareCenterWorld = strapEndWorld

      // 1) แคลมป์โลหะสี่เหลี่ยม (กว้างเกินสายผ้าเล็กน้อยเหมือนตัวหนีบจริง)
      const clampHalfWidth = ribbonWidth / 2 + 2.8 * hwScale
      const clampHalfHeight = 11.2 * hwScale

      // ระนาบหน้าบัตรสำหรับแบ่งครึ่งหน้า-หลัง (True Z-Occlusion)
      const slotWorld = getHoleWorld()
      const cardRotation = getCardRotation()
      const surfaceNormal = quaternion.rotate(cardRotation, { x: 0, y: 0, z: 1 })
      const slotPlaneZ = (point) => {
        if (Math.abs(surfaceNormal.z) < 0.08) return state.position.z
        return state.position.z - (
          surfaceNormal.x * (point.x - state.position.x)
          + surfaceNormal.y * (point.y - state.position.y)
        ) / surfaceNormal.z
      }

      // 2) ห่วงกลมเล็กใต้แคลมป์ (Eyelet Ring)
      const eyeletCenterWorld = vector.add(
        hardwareCenterWorld,
        vector.mul(clampTangentAxis, clampHalfHeight + 2.4 * hwScale),
      )
      const eyeletRx = 7.4 * hwScale
      const eyeletRy = 5.4 * hwScale
      const eyeletSegments = Array.from({ length: 28 }, (_, index) => {
        const angle0 = (Math.PI * 2 * index) / 28
        const angle1 = (Math.PI * 2 * (index + 1)) / 28
        const midAngle = (angle0 + angle1) * 0.5
        const pointAt = (angle) => vector.add(
          eyeletCenterWorld,
          vector.add(
            vector.mul(clampWidthAxis, eyeletRx * Math.cos(angle)),
            vector.mul(clampTangentAxis, eyeletRy * Math.sin(angle)),
          ),
        )
        const firstWorld = pointAt(angle0)
        const secondWorld = pointAt(angle1)
        const midpoint = vector.mul(vector.add(firstWorld, secondWorld), 0.5)
        const first = project(firstWorld)
        const second = project(secondWorld)
        const avgScale = (first.scale + second.scale) * 0.5
        return {
          first,
          second,
          angle: midAngle,
          depth: midpoint.z,
          width: 2.55 * avgScale * (0.9 + 0.1 * hwScale),
          isBack: false,
        }
      })

      // 3) ห่วงวงรีใหญ่ (Connecting Ring) — คล้องผ่านห่วงเล็กและลอดช่องเจาะแคปซูลจริง
      const jointRaw = vector.sub(slotWorld, eyeletCenterWorld)
      const jointAxis = vector.mul(jointRaw, 1 / Math.max(1e-4, vector.length(jointRaw)))
      let widthProjection = vector.sub(
        clampWidthAxis,
        vector.mul(jointAxis, vector.dot(clampWidthAxis, jointAxis)),
      )
      if (vector.length(widthProjection) < 1e-4) {
        widthProjection = { x: 1, y: 0, z: 0 }
      }
      const ringWidthAxis = vector.mul(widthProjection, 1 / Math.max(1e-4, vector.length(widthProjection)))
      const ringDepthRaw = vector.cross(ringWidthAxis, jointAxis)
      const ringDepthAxis = vector.mul(ringDepthRaw, 1 / Math.max(1e-4, vector.length(ringDepthRaw)))

      const ringTopWorld = vector.add(eyeletCenterWorld, vector.mul(jointAxis, 0.8 * hwScale))
      const ringBottomWorld = vector.add(slotWorld, vector.mul(jointAxis, 4.2))
      const ringCenter = vector.mul(vector.add(ringTopWorld, ringBottomWorld), 0.5)
      const ringRy = Math.max(10, vector.length(vector.sub(ringBottomWorld, ringTopWorld)) * 0.5)
      const ringRx = 8.4 * hwScale
      const ringRz = 10.4

      const largeRingSegments = Array.from({ length: 40 }, (_, index) => {
        const angle0 = (Math.PI * 2 * index) / 40
        const angle1 = (Math.PI * 2 * (index + 1)) / 40
        const midAngle = (angle0 + angle1) * 0.5
        // cos(angle) คู่ทั้งแกน X และ -Z เพื่อให้ซีกหนึ่งพาดหน้าบัตร และอีกซีกมุดหลังบัตร
        const pointAt = (angle) => vector.add(
          ringCenter,
          vector.add(
            vector.add(
              vector.mul(ringWidthAxis, ringRx * Math.cos(angle)),
              vector.mul(jointAxis, ringRy * Math.sin(angle)),
            ),
            vector.mul(ringDepthAxis, -ringRz * Math.cos(angle)),
          ),
        )
        const firstWorld = pointAt(angle0)
        const secondWorld = pointAt(angle1)
        const midpoint = vector.mul(vector.add(firstWorld, secondWorld), 0.5)
        const first = project(firstWorld)
        const second = project(secondWorld)
        const avgScale = (first.scale + second.scale) * 0.5
        const isFront = midpoint.z >= slotPlaneZ(midpoint)
        return {
          first,
          second,
          angle: midAngle,
          depth: midpoint.z,
          layer: isFront ? 'front' : 'back',
          width: 3.15 * avgScale * (0.9 + 0.1 * hwScale),
          isBack: !isFront,
        }
      })

      // วาดลวดโลหะ 3 Pass (ขอบเข้ม -> เนื้อโครเมียม -> ไฮไลต์ขาว) เพื่อให้ท่อนลวดเนียนต่อเนื่อง
      const drawRingGroup = (context, segments, options = {}) => {
        if (!segments.length) return
        const {
          shadow = false,
          shadowBlur = 2.8 * scale,
          shadowOffsetX = 0.8 * scale,
          shadowOffsetY = 1.6 * scale,
        } = options

        context.save()
        context.lineCap = 'round'
        if (shadow) {
          context.shadowColor = 'rgba(0, 0, 0, 0.62)'
          context.shadowBlur = shadowBlur
          context.shadowOffsetX = shadowOffsetX
          context.shadowOffsetY = shadowOffsetY
        }
        segments.forEach((segment) => {
          context.beginPath()
          context.moveTo(segment.first.x, segment.first.y)
          context.lineTo(segment.second.x, segment.second.y)
          context.strokeStyle = 'rgba(7, 9, 13, 0.96)'
          context.lineWidth = segment.width * 1.46
          context.stroke()
        })
        context.restore()

        context.save()
        context.lineCap = 'round'
        segments.forEach((segment) => {
          const dim = segment.isBack ? 0.72 : 1
          const sheen = 0.5 + 0.5 * Math.cos(segment.angle * 2 + 1.1)
          const metalTone = Math.round((118 + sheen * 118) * dim)
          const edgeTone = Math.round(metalTone * 0.78)
          context.beginPath()
          context.moveTo(segment.first.x, segment.first.y)
          context.lineTo(segment.second.x, segment.second.y)
          context.strokeStyle = `rgb(${edgeTone + 4}, ${metalTone}, ${Math.min(255, metalTone + 6)})`
          context.lineWidth = segment.width
          context.stroke()
        })
        context.restore()

        context.save()
        context.lineCap = 'round'
        segments.forEach((segment) => {
          const sheen = 0.5 + 0.5 * Math.cos(segment.angle * 2 + 1.1)
          const hiOffset = segment.width * 0.17
          const hiAlpha = segment.isBack ? 0.36 : 0.58 + sheen * 0.36
          context.beginPath()
          context.moveTo(segment.first.x - hiOffset, segment.first.y - hiOffset)
          context.lineTo(segment.second.x - hiOffset, segment.second.y - hiOffset)
          context.strokeStyle = `rgba(255, 255, 255, ${hiAlpha.toFixed(2)})`
          context.lineWidth = Math.max(0.75, segment.width * 0.28)
          context.stroke()
        })
        context.restore()
      }

      // วาดครึ่งหลังของห่วงใหญ่ลง canvasBack (ลอดหลังห่วงเล็ก + หลังขอบบัตร และเห็นผ่านช่องเจาะ)
      const backSegments = largeRingSegments
        .filter((segment) => segment.layer === 'back')
        .sort((first, second) => first.depth - second.depth)
      drawRingGroup(backContext, backSegments, {
        shadow: true,
        shadowBlur: 1.8 * scale,
        shadowOffsetX: 0,
        shadowOffsetY: 1 * scale,
      })

      // วาดห่วงเล็กก่อน แล้วค่อยวาดครึ่งหน้าของห่วงใหญ่ทับ (เพื่อให้สลับทับ-ลอดคล้องกันจริง)
      drawRingGroup(frontContext, eyeletSegments, {
        shadow: true,
        shadowBlur: 2.2 * scale,
        shadowOffsetX: 0,
        shadowOffsetY: 1.2 * scale,
      })

      const frontLargeSegments = largeRingSegments
        .filter((segment) => segment.layer === 'front')
        .sort((first, second) => first.depth - second.depth)
      drawRingGroup(frontContext, frontLargeSegments, {
        shadow: true,
        shadowBlur: 3.2 * scale,
        shadowOffsetX: 0.9 * scale,
        shadowOffsetY: 1.8 * scale,
      })

      // 4) วาดแคลมป์โลหะทับปลายสายและจุดยึดด้านบนของห่วงเล็ก
// 4) วาดแคลมป์โลหะแบบ 3D จริง (มีความหนา + ขอบบากเอียง + ผิวขัดแปรง + แสงสะท้อนเคลื่อนตามมุม)
      const clampDepthRaw = vector.cross(clampWidthAxis, clampTangentAxis)
      const clampDepthAxis = vector.mul(
        clampDepthRaw,
        1 / Math.max(1e-4, vector.length(clampDepthRaw)),
      )
      const clampViewDir = {
        x: state.originX - hardwareCenterWorld.x,
        y: state.originY - hardwareCenterWorld.y,
        z: state.focal - hardwareCenterWorld.z,
      }
      const clampViewUnit = vector.mul(
        clampViewDir,
        1 / Math.max(1e-4, vector.length(clampViewDir)),
      )
      const clampFaceSign = vector.dot(clampDepthAxis, clampViewUnit) >= 0 ? 1 : -1
      const visibleNormal = vector.mul(clampDepthAxis, clampFaceSign)

      // ทิศแสงหลัก (บน-ซ้าย-หน้า) สำหรับคำนวณแสงเงาโลหะแบบ Blinn-Phong
      const lightDirRaw = { x: -0.38, y: -0.62, z: 0.68 }
      const lightDir = vector.mul(lightDirRaw, 1 / vector.length(lightDirRaw))
      const halfVecRaw = vector.add(lightDir, clampViewUnit)
      const halfVec = vector.mul(halfVecRaw, 1 / Math.max(1e-4, vector.length(halfVecRaw)))

      // ขนาดความหนาและขอบบาก 3D
      const clampHalfDepth = 4.6 * hwScale
      const clampRadius = 4.5 * hwScale
      const bevelInset = 1.45 * hwScale
      const bevelDepth = 1.35 * hwScale
      const innerInset = 3.1 * hwScale
      const innerRadius = 2.4 * hwScale

      const backDepth = -clampFaceSign * clampHalfDepth
      const shoulderDepth = clampFaceSign * (clampHalfDepth - bevelDepth)
      const frontDepth = clampFaceSign * clampHalfDepth

      const projectClampPoint = (across, along, depthOffset) => project(vector.add(
        hardwareCenterWorld,
        vector.add(
          vector.add(
            vector.mul(clampWidthAxis, across),
            vector.mul(clampTangentAxis, along),
          ),
          vector.mul(clampDepthAxis, depthOffset),
        ),
      ))

      // สร้างจุดรอบขอบโค้งมนในพิกัด 3D เพื่อให้สันขอบโค้งเนียนเวลาหมุนเอียง
      const sampleClampPerimeter = (halfW, halfH, radius, depthOffset, slicesPerCorner = 4) => {
        const r = Math.min(radius, halfW * 0.9, halfH * 0.9)
        const cornerDefs = [
          { cx: -halfW + r, cy: -halfH + r, start: Math.PI, end: Math.PI * 1.5 },
          { cx: halfW - r, cy: -halfH + r, start: Math.PI * 1.5, end: Math.PI * 2 },
          { cx: halfW - r, cy: halfH - r, start: 0, end: Math.PI * 0.5 },
          { cx: -halfW + r, cy: halfH - r, start: Math.PI * 0.5, end: Math.PI },
        ]
        const pts = []
        cornerDefs.forEach((corner) => {
          for (let i = 0; i <= slicesPerCorner; i += 1) {
            const angle = corner.start + ((corner.end - corner.start) * i) / slicesPerCorner
            const across = corner.cx + Math.cos(angle) * r
            const along = corner.cy + Math.sin(angle) * r
            const world = vector.add(
              hardwareCenterWorld,
              vector.add(
                vector.add(
                  vector.mul(clampWidthAxis, across),
                  vector.mul(clampTangentAxis, along),
                ),
                vector.mul(clampDepthAxis, depthOffset),
              ),
            )
            const wallNormal = vector.add(
              vector.mul(clampWidthAxis, Math.cos(angle)),
              vector.mul(clampTangentAxis, Math.sin(angle)),
            )
            pts.push({ world, screen: project(world), normal: wallNormal })
          }
        })
        return pts
      }

      const tracePolygon = (context, pts) => {
        if (!pts.length) return
        context.beginPath()
        context.moveTo(pts[0].screen.x, pts[0].screen.y)
        for (let i = 1; i < pts.length; i += 1) {
          context.lineTo(pts[i].screen.x, pts[i].screen.y)
        }
        context.closePath()
      }

      // วาดแถบความหนาด้านข้าง และขอบบากเอียง 45° โดยเรียงตามความลึก Z
      const drawExtrudedBand = (context, ringA, ringB, normalBiasZ = 0) => {
        const strips = []
        const count = ringA.length
        for (let i = 0; i < count; i += 1) {
          const next = (i + 1) % count
          const a0 = ringA[i]
          const a1 = ringA[next]
          const b0 = ringB[i]
          const b1 = ringB[next]
          if (vector.length(vector.sub(a1.world, a0.world)) < 0.05) continue
          const avgN = vector.add(a0.normal, a1.normal)
          let unitN = vector.mul(avgN, 1 / Math.max(1e-4, vector.length(avgN)))
          if (normalBiasZ !== 0) {
            const tilted = vector.add(
              vector.mul(unitN, 0.72),
              vector.mul(visibleNormal, normalBiasZ),
            )
            unitN = vector.mul(tilted, 1 / Math.max(1e-4, vector.length(tilted)))
          }
          const depth = (a0.world.z + a1.world.z + b0.world.z + b1.world.z) * 0.25
          strips.push({ a0, a1, b0, b1, normal: unitN, depth })
        }
        strips.sort((first, second) => first.depth - second.depth)
        strips.forEach((strip) => {
          const diff = Math.max(0, vector.dot(strip.normal, lightDir))
          const spec = Math.pow(Math.max(0, vector.dot(strip.normal, halfVec)), 14)
          const rim = Math.pow(1 - Math.abs(vector.dot(strip.normal, clampViewUnit)), 2.2)
          const sideBoost = normalBiasZ !== 0 ? 1.14 : 0.9
          const tone = Math.max(20, Math.min(255, Math.round((30 + diff * 128 + spec * 145 + rim * 42) * sideBoost)))
          const color = `rgb(${Math.max(16, tone - 4)}, ${tone}, ${Math.min(255, tone + 8)})`
          context.fillStyle = color
          context.strokeStyle = color
          context.lineWidth = 0.75
          context.beginPath()
          context.moveTo(strip.a0.screen.x, strip.a0.screen.y)
          context.lineTo(strip.a1.screen.x, strip.a1.screen.y)
          context.lineTo(strip.b1.screen.x, strip.b1.screen.y)
          context.lineTo(strip.b0.screen.x, strip.b0.screen.y)
          context.closePath()
          context.fill()
          context.stroke()
        })
      }

      const backPts = sampleClampPerimeter(clampHalfWidth, clampHalfHeight, clampRadius, backDepth)
      const shoulderPts = sampleClampPerimeter(clampHalfWidth, clampHalfHeight, clampRadius, shoulderDepth)
      const frontOuterPts = sampleClampPerimeter(
        clampHalfWidth - bevelInset,
        clampHalfHeight - bevelInset,
        Math.max(2 * hwScale, clampRadius - bevelInset),
        frontDepth,
      )
      const innerHalfW = clampHalfWidth - innerInset
      const innerHalfH = clampHalfHeight - innerInset
      const innerPts = sampleClampPerimeter(innerHalfW, innerHalfH, innerRadius, frontDepth)

      const sheenShift = Math.max(-0.14, Math.min(0.14,
        vector.dot(visibleNormal, { x: 1, y: 0, z: 0 }) * 0.32
          + Math.sin(clampWobble * 2.5) * 0.06))
      const clamp01 = (v) => Math.max(0.01, Math.min(0.99, v))

      frontContext.save()
      frontContext.lineJoin = 'round'

      // 4A) ฝาหลัง + เงาตกกระทบลงสายผ้าและห่วงเล็ก
      frontContext.shadowColor = 'rgba(0, 0, 0, 0.78)'
      frontContext.shadowBlur = 7.5 * scale
      frontContext.shadowOffsetY = 3.2 * scale
      frontContext.fillStyle = '#181b20'
      tracePolygon(frontContext, backPts)
      frontContext.fill()
      frontContext.shadowColor = 'transparent'

      // 4B) สันความหนาด้านข้าง (Side Walls) และขอบบากเอียงรับแสง 45° (Chamfer Bevel)
      drawExtrudedBand(frontContext, backPts, shoulderPts, 0)
      drawExtrudedBand(frontContext, shoulderPts, frontOuterPts, 0.69)

      // 4C) ขอบโครเมียมหน้า (Chrome Bezel) ที่แถบเงาเลื่อนไหลตามมุมหมุน
      const fLeft = projectClampPoint(-clampHalfWidth, 0, frontDepth)
      const fRight = projectClampPoint(clampHalfWidth, 0, frontDepth)
      const fTop = projectClampPoint(0, -clampHalfHeight, frontDepth)
      const fBottom = projectClampPoint(0, clampHalfHeight, frontDepth)

      tracePolygon(frontContext, frontOuterPts)
      const chromeGrad = frontContext.createLinearGradient(fLeft.x, fLeft.y, fRight.x, fRight.y)
      chromeGrad.addColorStop(0, '#646b75')
      chromeGrad.addColorStop(clamp01(0.18 + sheenShift), '#ffffff')
      chromeGrad.addColorStop(clamp01(0.36 + sheenShift), '#9ca3af')
      chromeGrad.addColorStop(clamp01(0.54 + sheenShift), '#23272e')
      chromeGrad.addColorStop(clamp01(0.74 + sheenShift), '#e5e7eb')
      chromeGrad.addColorStop(clamp01(0.88 + sheenShift), '#475569')
      chromeGrad.addColorStop(1, '#cbd5e1')
      frontContext.fillStyle = chromeGrad
      frontContext.fill()

      // แสงไล่บน-ล่างบนขอบโครเมียม + จุดแสงวาวตรงมุมบนซ้าย
      const chromeVert = frontContext.createLinearGradient(fTop.x, fTop.y, fBottom.x, fBottom.y)
      chromeVert.addColorStop(0, 'rgba(255, 255, 255, 0.34)')
      chromeVert.addColorStop(0.35, 'rgba(255, 255, 255, 0)')
      chromeVert.addColorStop(1, 'rgba(0, 0, 0, 0.45)')
      frontContext.fillStyle = chromeVert
      frontContext.fill()

      const glintPt = projectClampPoint(-clampHalfWidth * 0.72, -clampHalfHeight * 0.68, frontDepth)
      const glintGrad = frontContext.createRadialGradient(
        glintPt.x, glintPt.y, 0.5 * scale,
        glintPt.x, glintPt.y, 12 * scale,
      )
      glintGrad.addColorStop(0, 'rgba(255, 255, 255, 0.72)')
      glintGrad.addColorStop(1, 'rgba(255, 255, 255, 0)')
      frontContext.fillStyle = glintGrad
      frontContext.fill()

      // 4D) แผ่นกลาง Satin Gunmetal แบบหลุมยุบ + ลายขัดแปรง 3D + ร่องย้ำ
      const iTop = projectClampPoint(0, -innerHalfH, frontDepth)
      const iBottom = projectClampPoint(0, innerHalfH, frontDepth)
      const iLeft = projectClampPoint(-innerHalfW, 0, frontDepth)
      const iRight = projectClampPoint(innerHalfW, 0, frontDepth)

      frontContext.save()
      tracePolygon(frontContext, innerPts)
      frontContext.clip()

      const gunmetalGrad = frontContext.createLinearGradient(iTop.x, iTop.y, iBottom.x, iBottom.y)
      gunmetalGrad.addColorStop(0, '#1c1f24')
      gunmetalGrad.addColorStop(0.18, '#3b4049')
      gunmetalGrad.addColorStop(0.48, '#5a616d')
      gunmetalGrad.addColorStop(0.78, '#2b2f36')
      gunmetalGrad.addColorStop(1, '#434954')
      frontContext.fillStyle = gunmetalGrad
      frontContext.fillRect(
        Math.min(fLeft.x, fRight.x, fTop.x, fBottom.x) - 10,
        Math.min(fLeft.y, fRight.y, fTop.y, fBottom.y) - 10,
        Math.max(fLeft.x, fRight.x, fTop.x, fBottom.x) - Math.min(fLeft.x, fRight.x, fTop.x, fBottom.x) + 20,
        Math.max(fLeft.y, fRight.y, fTop.y, fBottom.y) - Math.min(fLeft.y, fRight.y, fTop.y, fBottom.y) + 20,
      )

      // แสงเหลือบบาง ๆ ที่กวาดผ่านแผ่นกลางตอนเหวี่ยงบัตร
      const sheenCenter = Math.max(0.2, Math.min(0.8, 0.5 + sheenShift * 1.4))
      const innerSheen = frontContext.createLinearGradient(iLeft.x, iLeft.y, iRight.x, iRight.y)
      innerSheen.addColorStop(0, 'rgba(255, 255, 255, 0)')
      innerSheen.addColorStop(Math.max(0.02, sheenCenter - 0.24), 'rgba(255, 255, 255, 0)')
      innerSheen.addColorStop(sheenCenter, 'rgba(255, 255, 255, 0.22)')
      innerSheen.addColorStop(Math.min(0.98, sheenCenter + 0.24), 'rgba(255, 255, 255, 0)')
      innerSheen.addColorStop(1, 'rgba(255, 255, 255, 0)')
      frontContext.fillStyle = innerSheen
      frontContext.fill()

      // ลายขัดแปรงโลหะแนวนอน (Brushed Steel Grain) ที่เอียงตามระนาบ 3D จริง
      frontContext.lineWidth = Math.max(0.55, 0.65 * scale)
      for (let i = 0; i < 14; i += 1) {
        const alongY = -innerHalfH + 1.2 * hwScale + ((innerHalfH * 2 - 2.4 * hwScale) * i) / 13
        const p0 = projectClampPoint(-innerHalfW, alongY, frontDepth)
        const p1 = projectClampPoint(innerHalfW, alongY, frontDepth)
        const seed = (i * 0.37) % 1
        frontContext.strokeStyle = i % 2 === 0
          ? `rgba(255, 255, 255, ${(0.03 + seed * 0.045).toFixed(3)})`
          : `rgba(0, 0, 0, ${(0.08 + seed * 0.1).toFixed(3)})`
        frontContext.beginPath()
        frontContext.moveTo(p0.x, p0.y)
        frontContext.lineTo(p1.x, p1.y)
        frontContext.stroke()
      }

      // ร่องกดย้ำสายแนวนอนบาง ๆ ด้านบน-ล่าง ให้ดูเป็นเหล็กปั๊มขึ้นรูป
      [-innerHalfH * 0.56, innerHalfH * 0.56].forEach((seamY) => {
        const s0 = projectClampPoint(-innerHalfW, seamY, frontDepth)
        const s1 = projectClampPoint(innerHalfW, seamY, frontDepth)
        frontContext.strokeStyle = 'rgba(0, 0, 0, 0.34)'
        frontContext.lineWidth = 0.75 * scale
        frontContext.beginPath()
        frontContext.moveTo(s0.x, s0.y)
        frontContext.lineTo(s1.x, s1.y)
        frontContext.stroke()
        const h0 = projectClampPoint(-innerHalfW, seamY + 0.8 * hwScale, frontDepth)
        const h1 = projectClampPoint(innerHalfW, seamY + 0.8 * hwScale, frontDepth)
        frontContext.strokeStyle = 'rgba(255, 255, 255, 0.14)'
        frontContext.lineWidth = 0.6 * scale
        frontContext.beginPath()
        frontContext.moveTo(h0.x, h0.y)
        frontContext.lineTo(h1.x, h1.y)
        frontContext.stroke()
      })
      frontContext.restore()

      // 4E) ขอบหลุมด้านใน (Inner Well Bevel) — บน/ซ้ายตกเงามืด ล่าง/ขวารับแสงขาว ตรงข้ามขอบนอก
      frontContext.lineCap = 'round'
      for (let i = 0; i < innerPts.length; i += 1) {
        const next = (i + 1) % innerPts.length
        const avgN = vector.add(innerPts[i].normal, innerPts[next].normal)
        const unitN = vector.mul(avgN, 1 / Math.max(1e-4, vector.length(avgN)))
        const wallShade = vector.dot(unitN, lightDir)
        frontContext.strokeStyle = wallShade > 0
          ? `rgba(0, 0, 0, ${(0.36 + wallShade * 0.54).toFixed(2)})`
          : `rgba(241, 245, 249, ${(0.16 + Math.abs(wallShade) * 0.56).toFixed(2)})`
        frontContext.lineWidth = Math.max(0.8, 1.05 * scale)
        frontContext.beginPath()
        frontContext.moveTo(innerPts[i].screen.x, innerPts[i].screen.y)
        frontContext.lineTo(innerPts[next].screen.x, innerPts[next].screen.y)
        frontContext.stroke()
      }

      // เส้นตัดขอบนอกคมบาง ๆ ให้สันเหล็กเด่นชัดจากสายผ้าสีดำ
      tracePolygon(frontContext, shoulderPts)
      frontContext.strokeStyle = 'rgba(8, 10, 14, 0.65)'
      frontContext.lineWidth = 0.65 * scale
      frontContext.stroke()

      frontContext.restore()
    }

    const renderCard = () => {
      const cardRotation = getCardRotation()
      const matrix = quaternion.matrix(cardRotation)
      const x = state.position.x - state.cardWidth / 2
      const y = state.position.y - state.cardHeight / 2
      const z = state.position.z
      cardElement.style.transform =
        `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, ${z.toFixed(2)}px) ` +
        `matrix3d(${matrix.map((value) => value.toFixed(5)).join(',')})`
      cardElement.style.visibility = 'visible'

      const normal = quaternion.rotate(cardRotation, { x: 0, y: 0, z: 1 })
      shadow.style.opacity = Math.max(0.18, Math.min(0.65, 0.45 - z * 0.0018)).toFixed(2)
      shadow.style.transform =
        `translate3d(${(x + 28 + z * 0.25).toFixed(1)}px, ${(y + 34 + z * 0.3).toFixed(1)}px, 0) ` +
        `scaleX(${Math.max(0.28, Math.abs(normal.z)).toFixed(3)})`
      const glarePosition = 50 + normal.x * 48 - normal.y * 28
      const glareOpacity = Math.max(0.06, Math.min(0.45, 0.16 + Math.abs(normal.x) * 0.28))
      frontGlare.style.opacity = glareOpacity.toFixed(2)
      frontGlare.style.background =
        `linear-gradient(${115 + normal.x * 32}deg, transparent ${glarePosition - 26}%, ` +
        `rgba(255,255,255,0.48) ${glarePosition}%, transparent ${glarePosition + 26}%)`
      const backPosition = 50 - normal.x * 48 - normal.y * 28
      backGlare.style.opacity = glareOpacity.toFixed(2)
      backGlare.style.background =
        `linear-gradient(${115 - normal.x * 32}deg, transparent ${backPosition - 26}%, ` +
        `rgba(147,197,253,0.42) ${backPosition}%, transparent ${backPosition + 26}%)`
      cardElement.style.setProperty('--seal-hue', `${Math.round(state.unwrappedYaw * 120)}deg`)
      return normal
    }

    const animate = (now) => {
      if (state.destroyed || !state.visible) return
      const delta = Math.min(0.033, Math.max(0.001, (now - state.lastTime) / 1000))
      state.lastTime = now
      if (state.retract.active) {
        if (state.retract.phase === 'pulling') {
          state.retract.timer += delta
          const t = Math.min(1, state.retract.timer / RETRACT_PULL_DURATION)
          const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
          const pullTopY = state.anchor.y - state.cardHeight * 0.55
          state.position = {
            x: state.retract.startX + (state.originX - state.retract.startX) * ease,
            y: state.retract.startY + (pullTopY - state.retract.startY) * ease,
            z: state.retract.startZ * (1 - ease),
          }
          const s = state.retract.startRot
          state.rotation = quaternion.normalize({
            x: s.x * (1 - ease),
            y: s.y * (1 - ease),
            z: s.z * (1 - ease),
            w: s.w + (1 - s.w) * ease,
          })
          state.flipAngle = state.retract.startFlip * (1 - ease)
          state.unwrappedYaw = state.retract.startYaw * (1 - ease)
          state.previousYaw = state.unwrappedYaw
          state.stretch = 0
          syncStraightStrap()
          renderStrap()
          renderCard()
          if (t >= 1) {
            state.retract.phase = 'settling'
            state.retract.timer = 0
            state.retract.startY = pullTopY
          }
          state.frame = window.requestAnimationFrame(animate)
          return
        }

        if (state.retract.phase === 'settling') {
          state.retract.timer += delta
          const t = Math.min(1, state.retract.timer / RETRACT_SETTLE_DURATION)
          const c1 = 1.1
          const u = t - 1
          const ease = 1 + (c1 + 1) * u * u * u + c1 * u * u
          const parkedY = getParkedY()
          state.position = {
            x: state.originX,
            y: state.retract.startY + (parkedY - state.retract.startY) * ease,
            z: 0,
          }
          state.rotation = { x: 0, y: 0, z: 0, w: 1 }
          state.flipAngle = 0
          state.unwrappedYaw = 0
          state.previousYaw = 0
          state.stretch = 0
          syncStraightStrap()
          renderStrap()
          renderCard()
          if (t >= 1) {
            state.retract.phase = 'parked'
            state.position = { x: state.originX, y: parkedY, z: 0 }
            syncStraightStrap()
            renderStrap()
            renderCard()
            state.frame = 0
            return
          }
          state.frame = window.requestAnimationFrame(animate)
          return
        }

        state.frame = 0
        return
      }
      if (state.drag.active) {
        if (!state.autoFlip.peeking) state.autoFlip.timer = 0
      } else if (state.autoFlip.peeking) {
        state.autoFlip.timer += delta
        if (state.autoFlip.timer >= AUTO_FLIP_HOLD) {
          state.flipTarget = 0
          state.autoFlip.peeking = false
          state.autoFlip.timer = 0
        }
      } else if (state.flipTarget < Math.PI / 2) {
        state.autoFlip.timer += delta
        if (state.autoFlip.timer >= AUTO_FLIP_INTERVAL) {
          state.flipTarget = Math.PI
          state.autoFlip.peeking = true
          state.autoFlip.timer = 0
        }
      } else {
        state.autoFlip.timer = 0
      }
      const flipDifference = state.flipTarget - state.flipAngle
      state.flipAngle = Math.abs(flipDifference) < 0.002
        ? state.flipTarget
        : state.flipAngle + flipDifference * (1 - Math.exp(-delta * 9))
      simulate(delta * PHYSICS_SPEED)
      renderStrap()
      renderCard()
      state.frame = window.requestAnimationFrame(animate)
    }

    const setRetracted = (next) => {
      if (state.destroyed || next === state.retract.active) return
      if (next) {
        if (state.drag.active) {
          if (state.drag.pointerId !== null && cardElement.hasPointerCapture(state.drag.pointerId)) {
            cardElement.releasePointerCapture(state.drag.pointerId)
          }
          state.drag.active = false
          state.drag.pointerId = null
          cardElement.classList.remove('is-dragging')
        }
        const s = state.rotation
        const sign = s.w < 0 ? -1 : 1
        state.retract = {
          active: true,
          phase: 'pulling',
          releasing: false,
          timer: 0,
          startX: state.position.x,
          startY: state.position.y,
          startZ: state.position.z,
          startFlip: state.flipAngle,
          startYaw: state.unwrappedYaw,
          startRot: { x: s.x * sign, y: s.y * sign, z: s.z * sign, w: s.w * sign },
        }
        state.flipTarget = 0
        state.autoFlip.peeking = false
        state.autoFlip.timer = 0
        state.velocity = { x: 0, y: 0, z: 0 }
        state.spin = { x: 0, y: 0, z: 0 }
        cardElement.setAttribute('aria-pressed', 'false')
        if (!state.visible) {
          state.retract.phase = 'parked'
          state.position = { x: state.originX, y: getParkedY(), z: 0 }
          state.rotation = { x: 0, y: 0, z: 0, w: 1 }
          state.flipAngle = 0
          state.unwrappedYaw = 0
          state.previousYaw = 0
          state.stretch = 0
          syncStraightStrap()
          renderStrap()
          renderCard()
        } else if (!state.frame) {
          state.lastTime = performance.now()
          state.frame = window.requestAnimationFrame(animate)
        }
      } else {
        const normal = quaternion.rotate(state.rotation, { x: 0, y: 0, z: 1 })
        state.previousYaw = Math.atan2(normal.x, normal.z)
        state.retract.active = false
        state.retract.phase = 'idle'
        state.retract.releasing = true
        state.retract.timer = 0
        state.flipTarget = 0
        state.autoFlip.peeking = false
        state.autoFlip.timer = 0
        state.velocity = { x: -35, y: 120, z: 0 }
        state.spin = { x: 0.38, y: -1.1, z: 0.28 }
        state.stretch = 0
        syncStraightStrap()
        if (state.visible && !state.frame) {
          state.lastTime = performance.now()
          state.frame = window.requestAnimationFrame(animate)
        }
      }
    }
    setRetractedRef.current = setRetracted

    const startAnimation = () => {
      if (state.visible || state.destroyed) return
      state.visible = true
      if (state.retract.phase === 'parked') {
        renderStrap()
        renderCard()
        return
      }
      state.lastTime = performance.now()
      state.frame = window.requestAnimationFrame(animate)
    }
    const stopAnimation = () => {
      state.visible = false
      if (state.frame) window.cancelAnimationFrame(state.frame)
      state.frame = 0
    }
    const resize = () => {
      sizeStage(false)
      if (state.retract.phase === 'parked') {
        renderStrap()
        renderCard()
      }
    }
    sizeStage(true)
    renderStrap()
    renderCard()
    window.addEventListener('resize', resize)
    const observer = new ResizeObserver(resize)
    observer.observe(stage)
    const section = stage.closest('section')
    const visibilityObserver = section ? new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) startAnimation()
      else stopAnimation()
    }) : null
    visibilityObserver?.observe(section)
    if (!visibilityObserver) startAnimation()

    return () => {
      state.destroyed = true
      setRetractedRef.current = null
      stopAnimation()
      observer.disconnect()
      visibilityObserver?.disconnect()
      window.removeEventListener('resize', resize)
      cardElement.removeEventListener('pointerdown', pointerDown)
      cardElement.removeEventListener('keydown', keyDown)
      window.removeEventListener('pointermove', pointerMove)
      window.removeEventListener('pointerup', finishDrag)
      window.removeEventListener('pointercancel', finishDrag)
    }
  }, [])

  useEffect(() => {
    setRetractedRef.current?.(retracted)
  }, [retracted])

  return (
    <div className="lanyard-widget">
      <div className="lanyard-stage" ref={stageRef}>
        <div className="lanyard-shadow" ref={shadowRef} aria-hidden="true" />
        <canvas className="lanyard-canvas lanyard-canvas-back" ref={backCanvasRef} aria-hidden="true" />
        <div className="lanyard-card-perspective">
          <div
            className={`lanyard-card${retracted ? ' is-retracted' : ''}`}
            ref={cardRef}
            role="button"
            tabIndex={retracted ? -1 : 0}
            aria-pressed="false"
            aria-hidden={retracted || undefined}
            aria-label="บัตรประจำตัว 3 มิติ กดเพื่อพลิกหน้าและหลัง หรือลากเพื่อเหวี่ยง"
          >
            <span className="lanyard-card-edge lanyard-card-edge-left" />
            <span className="lanyard-card-edge lanyard-card-edge-right" />
            <span className="lanyard-card-edge lanyard-card-edge-top" />
            <span className="lanyard-card-edge lanyard-card-edge-bottom" />

            {/* === FRONT // ด้านหน้า === */}
            <div className="lanyard-face lanyard-front">
              <div className="lanyard-holder-header"><span /></div>
              <div className="lanyard-front-insert">
                <div className="lanyard-front-upper">
                  <div className="lanyard-front-topbar">
                    <span className="lanyard-junior">JUNIOR</span>
                    <span className="lanyard-institution">
                      <span className="lanyard-institution-text">
                        <b>KKU · NK</b>
                        <small>CS YEAR 3</small>
                      </span>
                      <ShieldEmblem className="lanyard-shield-mini" />
                    </span>
                  </div>

                  <div className="lanyard-role">{defaults.role}</div>

                  <div className="lanyard-front-middle">
                    <div className="lanyard-portrait-backdrop">
                      <span className="lanyard-crop-mark is-tl" aria-hidden="true" />
                      <span className="lanyard-crop-mark is-tr" aria-hidden="true" />
                      <span className="lanyard-crop-mark is-bl" aria-hidden="true" />
                      <span className="lanyard-crop-mark is-br" aria-hidden="true" />
                    </div>
                    <div className="lanyard-portrait">
                      <img
                        src={`${import.meta.env.BASE_URL}me1.png`}
                        alt={defaults.name}
                        draggable={false}
                      />
                    </div>
                    <span className="lanyard-vertical">MACHINE LEARNING</span>
                    <div className="lanyard-nameplate">
                      <b>{defaults.name}</b>
                      <small>ID NO. #KKU-NK-2026-03 // MEMBER</small>
                    </div>
                  </div>
                </div>

                <div className="lanyard-front-lower">
                  <div className="lanyard-front-brand">
                    <b>PORTFOLIO</b>
                    <small>Don&apos;t repeat yourself</small>
                  </div>
                  <div className="lanyard-front-stripes">
                    <span className="lanyard-hatch-bar" aria-hidden="true" />
                    <small>NO. 03-2026-KKU-NK</small>
                  </div>
                  <ReticleIcon className="lanyard-reticle" />
                </div>
              </div>
              <div className="lanyard-glare" ref={frontGlareRef} />
            </div>

            {/* === BACK // ด้านหลัง === */}
            <div className="lanyard-face lanyard-back">
              <div className="lanyard-holder-header"><span /></div>
              <div className="lanyard-back-insert">
                <div className="lanyard-back-top-stripes" aria-hidden="true">
                  <span /><i /><span />
                </div>

                <div className="lanyard-back-accent">
                  <ShieldEmblem className="lanyard-shield-main" />
                  <div className="lanyard-back-title">
                    <small>PORTFOLIO ACCESS PASS</small>
                    <b>DEVELOPER IDENTITY</b>
                  </div>
                  <span className="lanyard-back-accent-tag">2026</span>
                </div>

                <div className="lanyard-back-middle">
                  <span className="lanyard-back-rail-left" aria-hidden="true" />

                  <div className="lanyard-back-panel">
                    <div className="lanyard-barcode">
                      <BarcodeDecoration />
                      <small>*KKU-NK-2026-03*</small>
                    </div>

                    <div className="lanyard-back-techrow">
                      <CircuitDecoration className="lanyard-circuit" />
                      <div className="lanyard-auth-badge">
                        <ShieldEmblem />
                        <span>OPEN TO<br />WORK</span>
                      </div>
                    </div>

                    <div className="lanyard-info-rows">
                      <div className="lanyard-info-row">
                        <svg className="lanyard-info-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                          <circle cx="12" cy="8" r="4" />
                          <path d="M5 20c0-3.6 3.1-6 7-6s7 2.4 7 6" />
                        </svg>
                        <div className="lanyard-info-text">
                          <small>ROLE</small>
                          <b>JUNIOR {defaults.role}</b>
                        </div>
                      </div>

                      <div className="lanyard-info-row">
                        <svg className="lanyard-info-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                          <path d="m12 3 9 4.5-9 4.5-9-4.5L12 3Z" />
                          <path d="m3 12 9 4.5 9-4.5M3 16.5 12 21l9-4.5" />
                        </svg>
                        <div className="lanyard-info-text">
                          <small>STACK</small>
                          <b>REACT · PYTHON · ML · CSS 3D · SQL</b>
                        </div>
                      </div>

                      <div className="lanyard-info-row">
                        <svg className="lanyard-info-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                          <path d="M2 10 12 5l10 5-10 5-10-5Z" />
                          <path d="M6 12v4.5c0 1.7 2.7 3 6 3s6-1.3 6-3V12" />
                        </svg>
                        <div className="lanyard-info-text">
                          <small>CAMPUS</small>
                          <b>KKU · NK // CS YEAR 3</b>
                        </div>
                      </div>

                      <div className="lanyard-info-row is-active">
                        <svg className="lanyard-info-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                          <path d="M12 3 5 6v6c0 4.5 3 7.8 7 9 4-1.2 7-4.5 7-9V6l-7-3Z" />
                          <path d="m9 12 2 2 4-4" />
                        </svg>
                        <div className="lanyard-info-text">
                          <small>STATUS</small>
                          <b><i className="lanyard-status-dot" />OPEN TO WORK // ACTIVE</b>
                        </div>
                      </div>
                    </div>
                  </div>

                  <span className="lanyard-back-rail-right">PROGRAMMING // MACHINE LEARNING</span>
                </div>

                <div className="lanyard-back-footer-wrap">
                  <div className="lanyard-back-footer-row">
                    <div className="lanyard-back-pill">
                      <b>CREATIVE PORTFOLIO</b>
                      <small>DON&apos;T REPEAT YOURSELF</small>
                    </div>
                    <div className="lanyard-back-icons" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M4 4l16 16M20 4 4 20" />
                      </svg>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="7" />
                        <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
                      </svg>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="3" />
                        <path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1" />
                      </svg>
                    </div>
                  </div>
                  <div className="lanyard-micro-barcode" aria-hidden="true" />
                  <small className="lanyard-back-footer">If found, return via portfolio contact</small>
                </div>
              </div>
              <div className="lanyard-glare" ref={backGlareRef} />
            </div>
          </div>
        </div>
        <canvas className="lanyard-canvas lanyard-canvas-front" ref={frontCanvasRef} aria-hidden="true" />
      </div>
    </div>
  )
}
