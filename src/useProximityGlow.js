import { useEffect, useRef } from 'react'

function getClosestEdgePoint(px, py, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2)
  const centerX = px - width / 2
  const centerY = py - height / 2
  const halfWidth = width / 2 - r
  const halfHeight = height / 2 - r
  const nearestX = Math.max(-halfWidth, Math.min(halfWidth, centerX))
  const nearestY = Math.max(-halfHeight, Math.min(halfHeight, centerY))
  const offsetX = centerX - nearestX
  const offsetY = centerY - nearestY
  const cornerDistance = Math.hypot(offsetX, offsetY)

  if (cornerDistance > 0) {
    return {
      x: nearestX + (offsetX / cornerDistance) * r + width / 2,
      y: nearestY + (offsetY / cornerDistance) * r + height / 2,
      distance: Math.abs(cornerDistance - r),
    }
  }

  const horizontalDistance = width / 2 - Math.abs(centerX)
  const verticalDistance = height / 2 - Math.abs(centerY)
  if (horizontalDistance < verticalDistance) {
    return { x: centerX >= 0 ? width : 0, y: py, distance: horizontalDistance }
  }
  return { x: px, y: centerY >= 0 ? height : 0, distance: verticalDistance }
}

export default function useProximityGlow(targetSelector) {
  const containerRef = useRef(null)
  const pointerFrameRef = useRef(null)
  const pointerPositionRef = useRef({ x: 0, y: 0 })

  const onPointerMove = (event) => {
    pointerPositionRef.current = { x: event.clientX, y: event.clientY }
    if (pointerFrameRef.current !== null) return

    pointerFrameRef.current = window.requestAnimationFrame(() => {
      pointerFrameRef.current = null
      const container = containerRef.current
      if (!container) return

      const { x, y } = pointerPositionRef.current
      const maxDistance = parseFloat(
        window.getComputedStyle(container).getPropertyValue('--max-glow-distance'),
      ) || 140
      const targets = [...container.querySelectorAll(targetSelector)]
      if (container.matches(targetSelector)) targets.unshift(container)

      const glowValues = targets.map((target) => {
        const bounds = target.getBoundingClientRect()
        const radius = parseFloat(window.getComputedStyle(target).borderTopLeftRadius) || 0
        const edge = getClosestEdgePoint(
          x - bounds.left,
          y - bounds.top,
          bounds.width,
          bounds.height,
          radius,
        )
        const normalizedDistance = Math.max(0, 1 - edge.distance / maxDistance)
        return {
          target,
          edge,
          bloomOpacity: Math.pow(normalizedDistance, 1.8),
          borderOpacity: Math.pow(normalizedDistance, 1.15),
        }
      })

      glowValues.forEach(({ target, edge, bloomOpacity, borderOpacity }) => {
        target.style.setProperty('--edge-x', `${edge.x.toFixed(1)}px`)
        target.style.setProperty('--edge-y', `${edge.y.toFixed(1)}px`)
        target.style.setProperty('--glow-opacity', bloomOpacity.toFixed(3))
        target.style.setProperty('--border-opacity', borderOpacity.toFixed(3))
      })
    })
  }

  const onPointerLeave = () => {
    if (pointerFrameRef.current !== null) {
      window.cancelAnimationFrame(pointerFrameRef.current)
      pointerFrameRef.current = null
    }

    const container = containerRef.current
    if (!container) return
    const targets = [...container.querySelectorAll(targetSelector)]
    if (container.matches(targetSelector)) targets.unshift(container)
    targets.forEach((target) => {
      target.style.setProperty('--glow-opacity', '0')
      target.style.setProperty('--border-opacity', '0')
    })
  }

  useEffect(() => () => {
    if (pointerFrameRef.current !== null) {
      window.cancelAnimationFrame(pointerFrameRef.current)
    }
  }, [])

  return { ref: containerRef, onPointerMove, onPointerLeave }
}
