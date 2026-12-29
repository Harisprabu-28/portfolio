import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { useIntro } from '../context/IntroContext'

interface Particle {
  angle: number
  radiusX: number
  radiusY: number
  angularSpeed: number
  driftPhase: number
  driftAmp: number
  size: number
  baseAlpha: number
  pulseSpeed: number
  pulsePhase: number
}

function getFormattedTimeParts(date: Date) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return {
    hours: pad(date.getHours()),
    minutes: pad(date.getMinutes()),
    seconds: pad(date.getSeconds()),
  }
}

function createParticles(count: number, width: number, height: number): Particle[] {
  const rxMin = width * 0.28
  const rxMax = width * 0.46
  const ryMin = height * 0.24
  const ryMax = height * 0.44

  return Array.from({ length: count }, (_, i) => {
    const t = (i / count) * Math.PI * 2
    return {
      angle: t + (Math.random() - 0.5) * 0.4,
      radiusX: rxMin + Math.random() * (rxMax - rxMin),
      radiusY: ryMin + Math.random() * (ryMax - ryMin),
      angularSpeed: (Math.random() > 0.5 ? 1 : -1) * (0.12 + Math.random() * 0.16),
      driftPhase: Math.random() * Math.PI * 2,
      driftAmp: 2.5 + Math.random() * 4,
      size: 0.9 + Math.random() * 1.1,
      baseAlpha: 0.18 + Math.random() * 0.28,
      pulseSpeed: 0.9 + Math.random() * 1.1,
      pulsePhase: Math.random() * Math.PI * 2,
    }
  })
}

export default function HeroClock() {
  const { introComplete } = useIntro()
  const [now, setNow] = useState(() => new Date())
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  /* Sync local browser time every second */
  useEffect(() => {
    let timeoutId: number | null = null
    let cancelled = false

    const tick = () => {
      if (cancelled) return
      const current = new Date()
      setNow(current)
      const msToNextSecond = 1000 - current.getMilliseconds() + 8
      timeoutId = window.setTimeout(tick, msToNextSecond)
    }

    tick()

    const onVisibility = () => {
      if (!document.hidden) {
        if (timeoutId !== null) window.clearTimeout(timeoutId)
        tick()
      } else if (timeoutId !== null) {
        window.clearTimeout(timeoutId)
        timeoutId = null
      }
    }

    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      cancelled = true
      if (timeoutId !== null) window.clearTimeout(timeoutId)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  /* Lightweight Canvas particles concentrated around the clock */
  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let reducedMotion = motionQuery.matches
    let rafId: number | null = null
    let particles: Particle[] = []
    let width = 0
    let height = 0
    let lastTime = performance.now()

    const setupCanvas = () => {
      const rect = container.getBoundingClientRect()
      width = Math.max(rect.width, 220)
      height = Math.max(rect.height, 80)
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const count = window.innerWidth < 640 ? 8 : 15
      particles = createParticles(count, width, height)
    }

    const drawFrame = (nowMs: number, animate: boolean) => {
      const dt = Math.min((nowMs - lastTime) / 1000, 0.05)
      lastTime = nowMs

      ctx.clearRect(0, 0, width, height)
      const cx = width / 2
      const cy = height / 2
      const tSec = nowMs / 1000

      for (const p of particles) {
        if (animate) {
          p.angle += p.angularSpeed * dt
        }

        const drift = Math.sin(tSec * 0.9 + p.driftPhase) * p.driftAmp
        const x = cx + Math.cos(p.angle) * (p.radiusX + drift)
        const y = cy + Math.sin(p.angle) * (p.radiusY + drift * 0.65)

        // Keep particles clear of the inner clock text zone
        const normX = (x - cx) / (width * 0.23)
        const normY = (y - cy) / (height * 0.24)
        const insideTextMask = Math.min(1, Math.max(0.15, (normX * normX + normY * normY - 0.55) * 1.1))

        const fade = animate
          ? 0.45 + 0.55 * Math.sin(tSec * p.pulseSpeed + p.pulsePhase)
          : 0.55
        const alpha = p.baseAlpha * fade * insideTextMask

        if (alpha <= 0.01) continue

        // Subtle brass halo
        const glowRadius = p.size * 3.4
        const grad = ctx.createRadialGradient(x, y, 0, x, y, glowRadius)
        grad.addColorStop(0, `rgba(197, 160, 89, ${alpha.toFixed(3)})`)
        grad.addColorStop(1, 'rgba(197, 160, 89, 0)')
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.arc(x, y, glowRadius, 0, Math.PI * 2)
        ctx.fill()

        // Crisp brass core point
        ctx.fillStyle = `rgba(197, 160, 89, ${Math.min(0.75, alpha * 1.45).toFixed(3)})`
        ctx.beginPath()
        ctx.arc(x, y, p.size, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const loop = (nowMs: number) => {
      if (document.hidden || reducedMotion) {
        rafId = null
        return
      }
      drawFrame(nowMs, true)
      rafId = window.requestAnimationFrame(loop)
    }

    const startOrStop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId)
        rafId = null
      }
      if (reducedMotion) {
        drawFrame(performance.now(), false)
        return
      }
      if (!document.hidden) {
        lastTime = performance.now()
        rafId = window.requestAnimationFrame(loop)
      }
    }

    setupCanvas()
    startOrStop()

    const onResize = () => {
      setupCanvas()
      if (reducedMotion) drawFrame(performance.now(), false)
    }
    const onMotionChange = () => {
      reducedMotion = motionQuery.matches
      startOrStop()
    }

    window.addEventListener('resize', onResize, { passive: true })
    document.addEventListener('visibilitychange', startOrStop)
    motionQuery.addEventListener('change', onMotionChange)

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', startOrStop)
      motionQuery.removeEventListener('change', onMotionChange)
    }
  }, [])

  const { hours, minutes, seconds } = getFormattedTimeParts(now)

  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0, y: 12 }}
      animate={introComplete ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
      transition={{ delay: introComplete ? 1.25 : 0, duration: 0.45, ease: 'easeOut' }}
      className="relative mx-auto mt-5 sm:mt-6 px-8 py-3.5 sm:px-10 sm:py-4 flex flex-col items-center justify-center select-none"
      aria-label={`Local time ${hours}:${minutes}:${seconds}`}
    >
      {/* Floating brass particles around the clock */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none z-0"
      />

      {/* Clock readout */}
      <div className="relative z-10 flex flex-col items-center gap-1">
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-gold/80" aria-hidden="true" />
          <span className="text-[9px] sm:text-[10px] font-medium tracking-[0.28em] uppercase text-text-tertiary">
            Local Time
          </span>
        </div>

        <time
          dateTime={`${hours}:${minutes}:${seconds}`}
          className="font-mono tabular-nums text-lg sm:text-xl md:text-2xl font-medium tracking-[0.16em] text-text-primary leading-none"
        >
          <span>{hours}</span>
          <span className="text-gold mx-0.5">:</span>
          <span>{minutes}</span>
          <span className="text-gold mx-0.5">:</span>
          <span>{seconds}</span>
        </time>
      </div>
    </motion.div>
  )
}
