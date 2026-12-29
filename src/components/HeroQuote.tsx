import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { useIntro } from '../context/IntroContext'

/* ─── 4 Rotating Proverbs (quoted display) ─── */
const proverbs = [
  'Discipline wins always.',
  'Pressure is a privilege.',
  'Giving up is not in the blood.',
  'Every expert was once a beginner.',
]

const formattedProverbs = proverbs.map((text) => `"${text}"`)
const longestProverb = formattedProverbs.reduce((a, b) => (a.length >= b.length ? a : b), '')

const TYPING_INTERVAL_MS = 125
const SPACE_INTERVAL_MS = 110
const PAUSE_AFTER_TYPE_MS = 2500
const FADE_OUT_MS = 350
const REDUCED_ROTATE_MS = 4000

export default function HeroQuote() {
  const { introComplete } = useIntro()
  const [proverbIndex, setProverbIndex] = useState(0)
  const [charCount, setCharCount] = useState(0)
  const [fadingOut, setFadingOut] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  )

  const timerRef = useRef<number | null>(null)
  const taglineDelay = 1.1

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReducedMotion(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  /* Stream character-by-character and rotate continuously */
  useEffect(() => {
    if (!introComplete) return

    const clearTimer = () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
        timerRef.current = null
      }
    }

    const currentText = formattedProverbs[proverbIndex]

    if (reducedMotion) {
      setFadingOut(false)
      setCharCount(currentText.length)
      timerRef.current = window.setTimeout(() => {
        if (!document.hidden) {
          setProverbIndex((prev) => (prev + 1) % formattedProverbs.length)
        }
      }, REDUCED_ROTATE_MS)

      const onVisibility = () => {
        if (!document.hidden && timerRef.current === null) {
          timerRef.current = window.setTimeout(() => {
            setProverbIndex((prev) => (prev + 1) % formattedProverbs.length)
          }, REDUCED_ROTATE_MS)
        }
      }
      document.addEventListener('visibilitychange', onVisibility)
      return () => {
        clearTimer()
        document.removeEventListener('visibilitychange', onVisibility)
      }
    }

    let cancelled = false

    const scheduleStep = (delay: number, fn: () => void) => {
      clearTimer()
      timerRef.current = window.setTimeout(() => {
        if (!cancelled) fn()
      }, delay)
    }

    if (fadingOut) {
      scheduleStep(FADE_OUT_MS, () => {
        setCharCount(0)
        setFadingOut(false)
        setProverbIndex((prev) => (prev + 1) % formattedProverbs.length)
      })
    } else if (charCount < currentText.length) {
      const nextChar = currentText[charCount]
      const charDelay = nextChar === ' ' ? SPACE_INTERVAL_MS : TYPING_INTERVAL_MS
      scheduleStep(charDelay, () => {
        if (!document.hidden) {
          setCharCount((prev) => prev + 1)
        }
      })
    } else {
      scheduleStep(PAUSE_AFTER_TYPE_MS, () => {
        if (!document.hidden) {
          setFadingOut(true)
        }
      })
    }

    const handleVisibility = () => {
      if (document.hidden) {
        clearTimer()
      } else if (!cancelled && timerRef.current === null) {
        if (charCount < currentText.length) {
          scheduleStep(TYPING_INTERVAL_MS, () => setCharCount((prev) => prev + 1))
        } else {
          scheduleStep(PAUSE_AFTER_TYPE_MS, () => setFadingOut(true))
        }
      }
    }

    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      cancelled = true
      clearTimer()
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [introComplete, proverbIndex, charCount, fadingOut, reducedMotion])

  const displayedText = formattedProverbs[proverbIndex].slice(0, charCount)

  return (
    <motion.div
      className="absolute top-20 sm:top-24 left-4 sm:left-8 lg:left-12 z-30 max-w-[205px] sm:max-w-[340px]"
      initial={{ opacity: 0, x: -25 }}
      animate={introComplete ? { opacity: 1, x: 0 } : { opacity: 0, x: -25 }}
      transition={{ delay: introComplete ? taglineDelay : 0, duration: 0.4, ease: 'easeOut' }}
    >
      {/* Reserve layout space for the longest proverb to prevent layout shifts */}
      <div className="relative min-h-[50px] flex items-center">
        <p
          aria-hidden="true"
          className="text-xs sm:text-[13px] font-medium leading-snug italic opacity-0 select-none pointer-events-none"
        >
          {longestProverb}
          <span className="inline-block w-[5px]" />
        </p>

        <p
          aria-live="polite"
          className={`absolute inset-0 flex items-center text-xs sm:text-[13px] text-text-primary font-medium leading-snug italic transition-opacity duration-300 ${
            fadingOut ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <span>
            {displayedText}
            <span className="proverb-cursor" aria-hidden="true" />
          </span>
        </p>
      </div>
    </motion.div>
  )
}
