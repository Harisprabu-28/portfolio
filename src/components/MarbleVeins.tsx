import { heroVeinSegments, pageVeinSegments } from '../data/marbleVeins'

/**
 * Static Kintsugi-style antique-brass mineral veins inlaid in dark emerald marble.
 * Uses non-scaling hairline strokes so vein thickness remains delicate across all viewports.
 */
export function HeroMarbleVeins() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none select-none overflow-hidden"
    >
      <svg
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full"
        fill="none"
      >
        <defs>
          <linearGradient id="kintsugi-brass-hero" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#9A7A3B" />
            <stop offset="28%" stopColor="#C5A059" />
            <stop offset="52%" stopColor="#DFC285" />
            <stop offset="76%" stopColor="#C5A059" />
            <stop offset="100%" stopColor="#8C6D32" />
          </linearGradient>

          <radialGradient id="kintsugi-center-attenuation" cx="50%" cy="47%" r="46%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.34" />
            <stop offset="48%" stopColor="#ffffff" stopOpacity="0.62" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="1" />
          </radialGradient>

          <mask id="kintsugi-hero-mask">
            <rect width="1600" height="900" fill="url(#kintsugi-center-attenuation)" />
          </mask>
        </defs>

        <g mask="url(#kintsugi-hero-mask)">
          {/* Subtle recessed stone fissure shadow */}
          <g transform="translate(0.75, 1)">
            {heroVeinSegments.map((seg, idx) => (
              <path
                key={`hs-${idx}`}
                d={seg.d}
                stroke="#07110C"
                strokeWidth={seg.w + 0.55}
                strokeOpacity={seg.op * 0.72}
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </g>

          {/* Antique-brass Kintsugi mineral veins */}
          <g>
            {heroVeinSegments.map((seg, idx) => (
              <path
                key={`hb-${idx}`}
                d={seg.d}
                stroke="url(#kintsugi-brass-hero)"
                strokeWidth={seg.w}
                strokeOpacity={seg.op}
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </g>
        </g>
      </svg>
    </div>
  )
}

/**
 * Restrained Kintsugi mineral veins spanning the content sections below the Hero.
 * Softly attenuated behind the central reading column so cards remain crisp.
 */
export function PageMarbleVeins() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-x-0 top-[100vh] bottom-0 pointer-events-none select-none overflow-hidden z-0"
    >
      <svg
        viewBox="0 0 1600 3600"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full"
        fill="none"
      >
        <defs>
          <linearGradient id="kintsugi-brass-page" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#9A7A3B" />
            <stop offset="35%" stopColor="#C5A059" />
            <stop offset="65%" stopColor="#D8BA7C" />
            <stop offset="100%" stopColor="#8C6D32" />
          </linearGradient>

          <linearGradient id="kintsugi-column-soften" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="22%" stopColor="#ffffff" stopOpacity="0.65" />
            <stop offset="50%" stopColor="#ffffff" stopOpacity="0.42" />
            <stop offset="78%" stopColor="#ffffff" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.95" />
          </linearGradient>

          <mask id="kintsugi-page-mask">
            <rect width="1600" height="3600" fill="url(#kintsugi-column-soften)" />
          </mask>
        </defs>

        <g mask="url(#kintsugi-page-mask)">
          <g transform="translate(0.7, 0.9)">
            {pageVeinSegments.map((seg, idx) => (
              <path
                key={`ps-${idx}`}
                d={seg.d}
                stroke="#07110C"
                strokeWidth={seg.w + 0.45}
                strokeOpacity={seg.op * 0.65}
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </g>

          <g>
            {pageVeinSegments.map((seg, idx) => (
              <path
                key={`pb-${idx}`}
                d={seg.d}
                stroke="url(#kintsugi-brass-page)"
                strokeWidth={seg.w}
                strokeOpacity={seg.op}
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </g>
        </g>
      </svg>
    </div>
  )
}
