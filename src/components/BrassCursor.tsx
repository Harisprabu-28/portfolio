import { useEffect, useRef } from 'react'

interface TrailNode {
  x: number
  y: number
  born: number
}

interface CometParticle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  alpha: number
  decay: number
}

const TRAIL_LIFETIME_MS = 260
const MAX_TRAIL_NODES = 24
const MAX_PARTICLES = 22

export default function BrassCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)')
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

    let enabled = finePointerQuery.matches && !reducedMotionQuery.matches
    let rafId: number | null = null
    let isInside = false
    let isInteractive = false
    let isTextInput = false
    let isPressed = false

    let targetX = -100
    let targetY = -100
    let headX = -100
    let headY = -100
    let lastSpawnX = -100
    let lastSpawnY = -100
    let ringScale = 1
    let lastFrameMs = performance.now()

    const trail: TrailNode[] = []
    const particles: CometParticle[] = []

    const syncHtmlClass = (active: boolean) => {
      document.documentElement.classList.toggle('has-brass-cursor', active)
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = window.innerWidth
      const h = window.innerHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const clearCanvas = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
    }

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId)
        rafId = null
      }
    }

    const ensureLoop = () => {
      if (rafId === null && enabled && !document.hidden) {
        lastFrameMs = performance.now()
        rafId = window.requestAnimationFrame(render)
      }
    }

    const classifyTarget = (el: EventTarget | null) => {
      if (!(el instanceof Element)) {
        isInteractive = false
        isTextInput = false
        return
      }
      isTextInput = Boolean(
        el.closest('input, textarea, select, [contenteditable="true"]')
      )
      isInteractive = !isTextInput && Boolean(
        el.closest('a, button, [role="button"], label[for]')
      )
    }

    const render = (nowMs: number) => {
      if (!enabled || document.hidden) {
        stopLoop()
        clearCanvas()
        return
      }

      const dt = Math.min((nowMs - lastFrameMs) / 1000, 0.05)
      lastFrameMs = nowMs

      clearCanvas()

      // Smooth head tracking
      if (isInside) {
        headX += (targetX - headX) * 0.42
        headY += (targetY - headY) * 0.42

        trail.push({ x: headX, y: headY, born: nowMs })
        if (trail.length > MAX_TRAIL_NODES) {
          trail.shift()
        }
      }

      // Prune expired trail points
      while (trail.length > 0 && nowMs - trail[0].born > TRAIL_LIFETIME_MS) {
        trail.shift()
      }

      // Draw tapered comet tail ribbon
      if (trail.length > 1) {
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'
        for (let i = 1; i < trail.length; i++) {
          const prev = trail[i - 1]
          const curr = trail[i]
          const ageRatio = 1 - (nowMs - curr.born) / TRAIL_LIFETIME_MS
          const progress = i / trail.length
          const alpha = Math.max(0, ageRatio * progress * 0.42)
          if (alpha <= 0.01) continue

          ctx.strokeStyle = `rgba(197, 160, 89, ${alpha.toFixed(3)})`
          ctx.lineWidth = Math.max(0.6, progress * 3.4)
          ctx.beginPath()
          ctx.moveTo(prev.x, prev.y)
          ctx.lineTo(curr.x, curr.y)
          ctx.stroke()
        }
      }

      // Update and draw fading brass trail particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.vx *= 0.94
        p.vy *= 0.94
        p.alpha -= p.decay * dt

        if (p.alpha <= 0.01) {
          particles.splice(i, 1)
          continue
        }

        ctx.fillStyle = `rgba(197, 160, 89, ${p.alpha.toFixed(3)})`
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fill()
      }

      // Draw small brass-gold cursor indicator (keep subtle over text inputs)
      if (isInside && !isTextInput) {
        const targetScale = isPressed ? 0.82 : isInteractive ? 1.38 : 1
        ringScale += (targetScale - ringScale) * 0.24

        // Restrained warm brass ambient aura
        const auraRadius = 15 * ringScale
        const aura = ctx.createRadialGradient(headX, headY, 0, headX, headY, auraRadius)
        aura.addColorStop(0, 'rgba(197, 160, 89, 0.20)')
        aura.addColorStop(1, 'rgba(197, 160, 89, 0)')
        ctx.fillStyle = aura
        ctx.beginPath()
        ctx.arc(headX, headY, auraRadius, 0, Math.PI * 2)
        ctx.fill()

        // Outer hairline brass ring
        ctx.strokeStyle = isInteractive
          ? 'rgba(197, 160, 89, 0.72)'
          : 'rgba(197, 160, 89, 0.48)'
        ctx.lineWidth = 1.15
        ctx.beginPath()
        ctx.arc(headX, headY, 9.5 * ringScale, 0, Math.PI * 2)
        ctx.stroke()

        // Crisp brass core point
        ctx.fillStyle = '#C5A059'
        ctx.beginPath()
        ctx.arc(headX, headY, isPressed ? 2.4 : 3.0, 0, Math.PI * 2)
        ctx.fill()
      }

      // Sleep automatically when stationary and trail has settled
      const distSq = (targetX - headX) ** 2 + (targetY - headY) ** 2
      const settling =
        trail.length > 1 ||
        particles.length > 0 ||
        distSq > 0.25 ||
        Math.abs(ringScale - (isPressed ? 0.82 : isInteractive ? 1.38 : 1)) > 0.02

      if (isInside || settling) {
        rafId = window.requestAnimationFrame(render)
      } else {
        rafId = null
      }
    }

    const onPointerMove = (e: PointerEvent) => {
      if (!enabled || e.pointerType === 'touch') return

      if (!isInside) {
        isInside = true
        headX = e.clientX
        headY = e.clientY
        lastSpawnX = e.clientX
        lastSpawnY = e.clientY
        syncHtmlClass(true)
      }

      targetX = e.clientX
      targetY = e.clientY
      classifyTarget(e.target)

      const dx = e.clientX - lastSpawnX
      const dy = e.clientY - lastSpawnY
      const dist = Math.hypot(dx, dy)

      if (dist >= 6) {
        const count = Math.min(3, Math.floor(dist / 9))
        for (let i = 0; i < count; i++) {
          if (particles.length >= MAX_PARTICLES) {
            particles.shift()
          }
          const t = (i + 1) / (count + 1)
          particles.push({
            x: lastSpawnX + dx * t + (Math.random() - 0.5) * 4,
            y: lastSpawnY + dy * t + (Math.random() - 0.5) * 4,
            vx: -dx * 0.65 + (Math.random() - 0.5) * 18,
            vy: -dy * 0.65 + (Math.random() - 0.5) * 18,
            size: 0.9 + Math.random() * 1.1,
            alpha: 0.35 + Math.random() * 0.25,
            decay: 0.95 + Math.random() * 0.55,
          })
        }
        lastSpawnX = e.clientX
        lastSpawnY = e.clientY
      }

      ensureLoop()
    }

    const onPointerDown = (e: PointerEvent) => {
      if (!enabled || e.pointerType === 'touch') return
      isPressed = true
      ensureLoop()
    }

    const onPointerUp = () => {
      isPressed = false
      ensureLoop()
    }

    const onLeave = () => {
      isInside = false
      isPressed = false
      isInteractive = false
      isTextInput = false
      syncHtmlClass(false)
    }

    const onVisibilityOrEnvChange = () => {
      enabled = finePointerQuery.matches && !reducedMotionQuery.matches
      if (!enabled || document.hidden) {
        isInside = false
        trail.length = 0
        particles.length = 0
        syncHtmlClass(false)
        stopLoop()
        clearCanvas()
      }
    }

    resize()
    window.addEventListener('resize', resize, { passive: true })
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    window.addEventListener('pointerup', onPointerUp, { passive: true })
    document.addEventListener('mouseleave', onLeave)
    window.addEventListener('blur', onLeave)
    document.addEventListener('visibilitychange', onVisibilityOrEnvChange)
    finePointerQuery.addEventListener('change', onVisibilityOrEnvChange)
    reducedMotionQuery.addEventListener('change', onVisibilityOrEnvChange)

    return () => {
      stopLoop()
      syncHtmlClass(false)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', onPointerUp)
      document.removeEventListener('mouseleave', onLeave)
      window.removeEventListener('blur', onLeave)
      document.removeEventListener('visibilitychange', onVisibilityOrEnvChange)
      finePointerQuery.removeEventListener('change', onVisibilityOrEnvChange)
      reducedMotionQuery.removeEventListener('change', onVisibilityOrEnvChange)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[9999]"
    />
  )
}
