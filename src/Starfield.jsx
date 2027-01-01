import { useEffect, useRef } from 'react'

const STAR_COLORS = [
  '255, 255, 255',
  '226, 232, 240',
  '191, 219, 254',
]

function createStar(width, height) {
  const layer = Math.random()
  const isNear = layer > 0.88
  const isMid = layer > 0.5 && !isNear

  const radius = isNear
    ? Math.random() * 0.9 + 1.3
    : isMid
      ? Math.random() * 0.5 + 0.85
      : Math.random() * 0.4 + 0.45

  // ความเร็วในการลอยขึ้น (px ต่อวินาที)
  const speed = isNear
    ? Math.random() * 14 + 20
    : isMid
      ? Math.random() * 10 + 11
      : Math.random() * 6 + 5

  const baseAlpha = isNear
    ? Math.random() * 0.3 + 0.65
    : isMid
      ? Math.random() * 0.3 + 0.4
      : Math.random() * 0.25 + 0.2

  return {
    x: Math.random() * width,
    y: Math.random() * height,
    radius,
    speed,
    baseAlpha,
    color: isNear && Math.random() > 0.45
      ? STAR_COLORS[2]
      : STAR_COLORS[Math.floor(Math.random() * 2)],
    twinkleSpeed: Math.random() * 1.8 + 0.7,
    phase: Math.random() * Math.PI * 2,
    drift: (Math.random() - 0.5) * 4, // เอนซ้าย/ขวาเบาๆ
  }
}

export default function Starfield() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined

    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let width = 0
    let height = 0
    let stars = []
    let frameId = 0
    let lastTime = 0

    const draw = (timeSec) => {
      ctx.clearRect(0, 0, width, height)

      for (const star of stars) {
        const twinkle = reducedMotion.matches
          ? 1
          : 0.65 + 0.35 * Math.sin(timeSec * star.twinkleSpeed + star.phase)
        const alpha = star.baseAlpha * twinkle

        // แสงฟุ้งจางๆ เฉพาะดาวดวงใหญ่
        if (star.radius > 1.3) {
          ctx.beginPath()
          ctx.arc(star.x, star.y, star.radius * 2.6, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(${star.color}, ${alpha * 0.16})`
          ctx.fill()
        }

        ctx.beginPath()
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${star.color}, ${alpha})`
        ctx.fill()
      }
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const nextWidth = window.innerWidth
      const nextHeight = window.innerHeight
      // ปรับจำนวนดาวตามขนาดหน้าจอ (45–160 ดวง)
      const targetCount = Math.min(160, Math.max(45, Math.floor((nextWidth * nextHeight) / 12000)))

      width = nextWidth
      height = nextHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      // คงตำแหน่งดาวเดิมไว้เวลาจอบนมือถือเปลี่ยนความสูงตอนเลื่อน
      if (stars.length === 0) {
        stars = Array.from({ length: targetCount }, () => createStar(width, height))
      } else if (stars.length < targetCount) {
        while (stars.length < targetCount) stars.push(createStar(width, height))
      } else if (stars.length > targetCount) {
        stars.length = targetCount
      }

      for (const star of stars) {
        if (star.x > width) star.x = Math.random() * width
        if (star.y > height) star.y = Math.random() * height
      }

      if (reducedMotion.matches) draw(0)
    }

    const animate = (now) => {
      if (!lastTime) lastTime = now
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now

      for (const star of stars) {
        star.y -= star.speed * dt
        star.x += star.drift * dt

        if (star.y < -star.radius * 4) {
          star.y = height + star.radius * 4
          star.x = Math.random() * width
        }
        if (star.x < -10) star.x = width + 10
        if (star.x > width + 10) star.x = -10
      }

      draw(now / 1000)
      frameId = requestAnimationFrame(animate)
    }

    const syncMotion = () => {
      cancelAnimationFrame(frameId)
      lastTime = 0
      if (reducedMotion.matches) {
        draw(0)
      } else {
        frameId = requestAnimationFrame(animate)
      }
    }

    resize()
    syncMotion()

    window.addEventListener('resize', resize)
    reducedMotion.addEventListener('change', syncMotion)

    return () => {
      cancelAnimationFrame(frameId)
      window.removeEventListener('resize', resize)
      reducedMotion.removeEventListener('change', syncMotion)
    }
  }, [])

  return <canvas className="starfield" ref={canvasRef} aria-hidden="true" />
}