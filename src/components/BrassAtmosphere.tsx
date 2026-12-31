import { useEffect, useState } from 'react'

interface TwinklePoint {
  top: string
  left: string
  size: number
  delay: string
  duration: string
  maxOpacity: number
  desktopOnly?: boolean
}

const TWINKLE_POINTS: TwinklePoint[] = [
  { top: '11%', left: '14%', size: 2, delay: '0.2s', duration: '5.4s', maxOpacity: 0.45 },
  { top: '16%', left: '78%', size: 2, delay: '1.8s', duration: '6.2s', maxOpacity: 0.42 },
  { top: '23%', left: '91%', size: 1.5, delay: '3.1s', duration: '4.8s', maxOpacity: 0.38 },
  { top: '28%', left: '8%', size: 2.5, delay: '0.9s', duration: '6.6s', maxOpacity: 0.4 },
  { top: '36%', left: '22%', size: 1.5, delay: '4.2s', duration: '5.2s', maxOpacity: 0.32, desktopOnly: true },
  { top: '42%', left: '86%', size: 2, delay: '2.4s', duration: '5.8s', maxOpacity: 0.44 },
  { top: '51%', left: '11%', size: 2, delay: '5.1s', duration: '6.4s', maxOpacity: 0.38 },
  { top: '58%', left: '72%', size: 1.5, delay: '1.1s', duration: '4.9s', maxOpacity: 0.34, desktopOnly: true },
  { top: '64%', left: '93%', size: 2.5, delay: '3.7s', duration: '6.8s', maxOpacity: 0.42 },
  { top: '71%', left: '17%', size: 1.5, delay: '2.9s', duration: '5.1s', maxOpacity: 0.36 },
  { top: '77%', left: '63%', size: 2, delay: '0.5s', duration: '6.0s', maxOpacity: 0.34, desktopOnly: true },
  { top: '84%', left: '82%', size: 2, delay: '4.6s', duration: '5.5s', maxOpacity: 0.4 },
  { top: '89%', left: '29%', size: 1.5, delay: '1.5s', duration: '4.7s', maxOpacity: 0.35 },
  { top: '14%', left: '41%', size: 1.5, delay: '5.7s', duration: '5.9s', maxOpacity: 0.3, desktopOnly: true },
  { top: '33%', left: '67%', size: 1.5, delay: '3.4s', duration: '6.1s', maxOpacity: 0.3, desktopOnly: true },
  { top: '68%', left: '44%', size: 2, delay: '2.1s', duration: '5.6s', maxOpacity: 0.32, desktopOnly: true },
  { top: '86%', left: '9%', size: 2, delay: '6.1s', duration: '6.3s', maxOpacity: 0.36, desktopOnly: true },
  { top: '46%', left: '28%', size: 1.5, delay: '4.9s', duration: '5.3s', maxOpacity: 0.28, desktopOnly: true },
]

export default function BrassAtmosphere() {
  const [paused, setPaused] = useState(() =>
    typeof document !== 'undefined' ? document.hidden : false
  )

  useEffect(() => {
    const onVisibilityChange = () => setPaused(document.hidden)
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => document.removeEventListener('visibilitychange', onVisibilityChange)
  }, [])

  return (
    <div
      aria-hidden="true"
      data-paused={paused ? 'true' : 'false'}
      className="brass-atmosphere fixed inset-0 pointer-events-none z-0 overflow-hidden"
    >
      {/* Subtle ambient brass lighting blended into forest-green background */}
      <div className="brass-ambient-glow brass-ambient-glow--top" />
      <div className="brass-ambient-glow brass-ambient-glow--bottom" />

      {/* Delicate diagonal & gently curved brass light stripes */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="brass-streaks-svg absolute inset-0 w-full h-full"
      >
        <defs>
          <linearGradient id="brass-streak-a" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#C5A059" stopOpacity="0" />
            <stop offset="32%" stopColor="#C5A059" stopOpacity="0.06" />
            <stop offset="52%" stopColor="#C5A059" stopOpacity="0.14" />
            <stop offset="74%" stopColor="#C5A059" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#C5A059" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="brass-streak-b" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#C5A059" stopOpacity="0" />
            <stop offset="28%" stopColor="#C5A059" stopOpacity="0.04" />
            <stop offset="50%" stopColor="#C5A059" stopOpacity="0.11" />
            <stop offset="72%" stopColor="#C5A059" stopOpacity="0.04" />
            <stop offset="100%" stopColor="#C5A059" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="brass-streak-c" x1="0%" y1="20%" x2="100%" y2="80%">
            <stop offset="0%" stopColor="#C5A059" stopOpacity="0" />
            <stop offset="40%" stopColor="#C5A059" stopOpacity="0.08" />
            <stop offset="65%" stopColor="#C5A059" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#C5A059" stopOpacity="0" />
          </linearGradient>
        </defs>

        <path
          d="M -120 190 Q 340 40 820 -40"
          fill="none"
          stroke="url(#brass-streak-a)"
          strokeWidth="1.2"
          className="brass-streak brass-streak--1"
        />
        <path
          d="M 520 -60 Q 980 220 1540 520"
          fill="none"
          stroke="url(#brass-streak-b)"
          strokeWidth="1"
          className="brass-streak brass-streak--2"
        />
        <path
          d="M -90 540 L 660 120"
          fill="none"
          stroke="url(#brass-streak-c)"
          strokeWidth="0.9"
          className="brass-streak brass-streak--3"
        />
        <path
          d="M 780 860 Q 1140 620 1560 440"
          fill="none"
          stroke="url(#brass-streak-a)"
          strokeWidth="1.1"
          className="brass-streak brass-streak--2"
        />
        <path
          d="M -60 760 Q 380 840 940 660"
          fill="none"
          stroke="url(#brass-streak-c)"
          strokeWidth="0.9"
          className="brass-streak brass-streak--1"
        />
      </svg>

      {/* Subtle shimmering brass sheen */}
      <div className="brass-shimmer-band" />

      {/* Low-density twinkling brass light points */}
      {TWINKLE_POINTS.map((pt, idx) => (
        <span
          key={idx}
          className={`brass-twinkle ${pt.desktopOnly ? 'hidden sm:block' : ''}`}
          style={
            {
              top: pt.top,
              left: pt.left,
              width: `${pt.size}px`,
              height: `${pt.size}px`,
              animationDelay: pt.delay,
              animationDuration: pt.duration,
              '--twinkle-max': pt.maxOpacity,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  )
}
