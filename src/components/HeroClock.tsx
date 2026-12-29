import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { useIntro } from '../context/IntroContext'

const istFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})

function getIstTimeString(date: Date): string {
  const parts = istFormatter.formatToParts(date)
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? '00'
  const hours = get('hour').replace(/^24$/, '00')
  const minutes = get('minute')
  const seconds = get('second')
  return `${hours}:${minutes}:${seconds}`
}

interface RollingDigitProps {
  digit: string
  reducedMotion: boolean
}

function RollingDigit({ digit, reducedMotion }: RollingDigitProps) {
  const [rollState, setRollState] = useState({
    prev: digit,
    curr: digit,
    phase: 'rest' as 'start' | 'end' | 'rest',
  })
  const rafRef = useRef<number | null>(null)

  useEffect(() => {
    if (digit === rollState.curr) return

    if (reducedMotion) {
      setRollState({ prev: digit, curr: digit, phase: 'rest' })
      return
    }

    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }

    setRollState((s) => ({
      prev: s.curr,
      curr: digit,
      phase: 'start',
    }))

    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = window.requestAnimationFrame(() => {
        setRollState((s) =>
          s.phase === 'start' ? { ...s, phase: 'end' } : s
        )
        rafRef.current = null
      })
    })
  }, [digit, reducedMotion, rollState.curr])

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current)
      }
    }
  }, [])

  if (reducedMotion) {
    return (
      <span className="inline-flex justify-center w-[0.68em] h-[1.25em] leading-[1.25em]">
        {digit}
      </span>
    )
  }

  const transform =
    rollState.phase === 'start' ? 'translateY(0%)' : 'translateY(-50%)'
  const transition =
    rollState.phase === 'end'
      ? 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)'
      : 'none'

  return (
    <span className="relative inline-block w-[0.68em] h-[1.25em] overflow-hidden align-top">
      <span
        className="flex flex-col will-change-transform"
        style={{ transform, transition }}
      >
        <span
          aria-hidden="true"
          className="block h-[1.25em] leading-[1.25em] text-center"
        >
          {rollState.prev}
        </span>
        <span className="block h-[1.25em] leading-[1.25em] text-center">
          {rollState.curr}
        </span>
      </span>
    </span>
  )
}

export default function HeroClock() {
  const { introComplete } = useIntro()
  const [timeStr, setTimeStr] = useState(() => getIstTimeString(new Date()))
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  )

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReducedMotion(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  /* Update IST time every second with accurate second alignment */
  useEffect(() => {
    let timeoutId: number | null = null
    let cancelled = false

    const tick = () => {
      if (cancelled) return
      const now = new Date()
      setTimeStr(getIstTimeString(now))
      const msToNextSecond = 1000 - now.getMilliseconds() + 10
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

  const [hh, mm, ss] = timeStr.split(':')

  return (
    <motion.div
      initial={{ opacity: 0, x: 25 }}
      animate={introComplete ? { opacity: 1, x: 0 } : { opacity: 0, x: 25 }}
      transition={{ delay: introComplete ? 1.1 : 0, duration: 0.4, ease: 'easeOut' }}
      className="absolute top-20 sm:top-24 right-4 sm:right-8 lg:right-12 z-30 min-h-[50px] flex items-center select-none"
      aria-label={`India Standard Time ${timeStr} IST`}
    >
      <time
        dateTime={`${timeStr}+05:30`}
        className="inline-flex items-center font-mono tabular-nums text-xs sm:text-sm md:text-[15px] font-medium tracking-[0.06em] text-text-primary leading-none"
      >
        <span className="inline-flex items-center">
          <RollingDigit digit={hh[0]} reducedMotion={reducedMotion} />
          <RollingDigit digit={hh[1]} reducedMotion={reducedMotion} />
        </span>
        <span className="text-gold mx-0.5 leading-[1.25em]">:</span>
        <span className="inline-flex items-center">
          <RollingDigit digit={mm[0]} reducedMotion={reducedMotion} />
          <RollingDigit digit={mm[1]} reducedMotion={reducedMotion} />
        </span>
        <span className="text-gold mx-0.5 leading-[1.25em]">:</span>
        <span className="inline-flex items-center">
          <RollingDigit digit={ss[0]} reducedMotion={reducedMotion} />
          <RollingDigit digit={ss[1]} reducedMotion={reducedMotion} />
        </span>
        <span className="ml-2 text-[10px] sm:text-[11px] font-sans font-semibold tracking-[0.18em] text-gold uppercase">
          IST
        </span>
      </time>
    </motion.div>
  )
}
