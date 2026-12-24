'use client'

import { createContext, useContext, useEffect, useRef, useSyncExternalStore } from 'react'
import { solidRenderer, waveRenderer, type Solid } from './geometry'

export const AmbientPaused = createContext(false)

const reducedMotion = '(prefers-reduced-motion: reduce)'
function watchMotion(update: () => void) {
  const query = window.matchMedia(reducedMotion)
  query.addEventListener('change', update)
  return () => query.removeEventListener('change', update)
}

// Match the static HTML during hydration and follow changes while the page is open.
export function useMotionPreference() {
  return useSyncExternalStore(
    watchMotion,
    () => window.matchMedia(reducedMotion).matches,
    () => true,
  )
}

export function MotionCanvas({ shape, paused = false }: { shape: Solid | 'wave'; paused?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const elapsed = useRef(0)
  const suspended = useContext(AmbientPaused) || paused
  useEffect(() => {
    const el = canvas.current!
    const ctx = el.getContext('2d')
    if (!ctx) return
    const reduce = matchMedia(reducedMotion)
    let draw: ((seconds: number) => void) | undefined
    let frame = 0
    let last = 0
    let inView = false
    function loop(now: number) {
      if (now - last >= 1000 / 30 - 1) {
        elapsed.current += Math.min(now - last, 70) / 1000
        last = now
        draw?.(elapsed.current)
      }
      frame = requestAnimationFrame(loop)
    }
    function sync() {
      cancelAnimationFrame(frame)
      if (!inView || document.hidden) return
      const width = el.clientWidth
      const height = el.clientHeight
      if (!width || !height) return
      const dpr = Math.min(devicePixelRatio, shape === 'wave' ? Math.min(2100 / width, 1.5) : 2)
      const w = Math.round(width * dpr),
        h = Math.round(height * dpr)
      if (!draw || el.width !== w || el.height !== h) {
        el.width = w
        el.height = h
        draw = shape === 'wave' ? waveRenderer(ctx!) : solidRenderer(ctx!, shape)
      }
      draw(elapsed.current)
      if (suspended || reduce.matches) return
      last = performance.now()
      frame = requestAnimationFrame(loop)
    }
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      sync()
    })
    const ro = new ResizeObserver(sync)
    io.observe(el)
    ro.observe(el)
    document.addEventListener('visibilitychange', sync)
    reduce.addEventListener('change', sync)
    return () => {
      cancelAnimationFrame(frame)
      io.disconnect()
      ro.disconnect()
      document.removeEventListener('visibilitychange', sync)
      reduce.removeEventListener('change', sync)
    }
  }, [shape, suspended])
  return <canvas aria-hidden className={shape === 'wave' ? 'contours' : 'wireframe'} ref={canvas} />
}

export function Backdrop() {
  const paused = useContext(AmbientPaused)
  useEffect(() => {
    document.documentElement.toggleAttribute('data-still', paused)
    return () => document.documentElement.removeAttribute('data-still')
  }, [paused])
  useEffect(() => {
    const sections = document.querySelectorAll('main > section, footer')
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) entry.target.toggleAttribute('data-in-view', entry.isIntersecting)
    })
    sections.forEach((section) => io.observe(section))
    return () => {
      io.disconnect()
      sections.forEach((section) => section.removeAttribute('data-in-view'))
    }
  }, [])
  return (
    <div className="backdrop" aria-hidden>
      <div className="dust loop" />
      {['left', 'right'].map((side) => (
        <svg
          key={side}
          className={'traces ' + side}
          viewBox="0 0 100 920"
          preserveAspectRatio="none"
          fill="none"
        >
          {[0, 1, 2].map((i) => (
            <g key={i} transform={'translate(' + i * 12 + ' ' + i * 22 + ')'}>
              <path d="M14 -80V150L54 190V308L23 339V565L44 586V744L6 782V960" stroke="currentColor" />
              <path
                className="loop packet"
                d="M14 -80V150L54 190V308L23 339V565L44 586V744L6 782V960"
                pathLength="100"
              />
              <circle cx="54" cy="256" r="3" fill="currentColor" />
              <circle cx="23" cy="480" r="2.5" fill="currentColor" />
              <circle cx="44" cy="660" r="3" fill="currentColor" />
            </g>
          ))}
        </svg>
      ))}
    </div>
  )
}

function Track({ secondary = false }: { secondary?: boolean }) {
  const d = secondary
    ? 'M-544 0a544 409 0 1 1 1088 0a544 409 0 1 1 -1088 0'
    : 'M-610 0a610 240 0 1 1 1220 0a610 240 0 1 1 -1220 0'
  return (
    <g className={secondary ? 'track outer' : 'track'} strokeLinecap="round">
      <path
        d={d}
        stroke={secondary ? '#90baff52' : '#7faaff77'}
        strokeDasharray={secondary ? '3 9' : undefined}
        strokeWidth="1.25"
      />
      <g className="comet loop">
        <path
          d={d}
          pathLength="100"
          stroke="#497bff"
          strokeWidth="3"
          strokeDasharray="10 90"
          opacity=".48"
        />
        <path d={d} pathLength="100" stroke="#81c5ff" strokeWidth="4" strokeDasharray="0 6 4 90" />
        <path
          d={d}
          pathLength="100"
          stroke="#497bff"
          strokeWidth="30"
          strokeDasharray="0 10 .01 89.99"
          opacity=".26"
        />
        <path
          d={d}
          pathLength="100"
          stroke="#e6faff"
          strokeWidth="13"
          strokeDasharray="0 10 .01 89.99"
        />
        <path d={d} pathLength="100" stroke="#8fcaff" strokeWidth="9" strokeDasharray="0 60 .01 39.99" />
      </g>
    </g>
  )
}

// Split the same ellipse around the WebGL canvas so the comet disappears
// behind the knot on the far half of its orbit.
export function Orbits({ front = false }: { front?: boolean }) {
  const clip = front ? 'near-orbit' : 'far-orbit'
  return (
    <svg className="orbit-rails loop" viewBox="-500 -500 1000 1000" fill="none" aria-hidden>
      <defs>
        <clipPath id={clip}>
          <rect x="-650" y={front ? 0 : -275} width="1300" height="275" />
        </clipPath>
      </defs>
      {!front && (
        <g transform="rotate(39)">
          <Track secondary />
        </g>
      )}
      <g transform="translate(8 16) rotate(-24)" clipPath={'url(#' + clip + ')'}>
        <Track />
      </g>
    </svg>
  )
}
