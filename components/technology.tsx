'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { CodeXml, Pause, Play } from 'lucide-react'
import {
  siReact,
  siNextdotjs,
  siJavascript,
  siTypescript,
  siTailwindcss,
  siFigma,
  siGsap,
  siNodedotjs,
  siGit,
  siThreedotjs,
  siWebgl,
  siHtml5,
  siCss,
  siFramer,
  type SimpleIcon,
} from 'simple-icons'
import { profile, statistics } from '@/content/portfolio'
import { Heading } from './sections'
import { Tilt } from './motion'

const metrics = [
  { name: 'Clients', value: statistics.clients, color: '#619aff' },
  { name: 'Projects delivered', value: statistics.projects, color: '#65e1f7' },
  { name: 'Coding hours', value: statistics.hours, color: '#a696ff' },
]

// Each drawing is a family of cross sections through a different solid.
function Wireframe({ shape }: { shape: number }) {
  const slices = Array.from({ length: 19 }, (_, i) => i - 9)
  return (
    <svg viewBox="-90 -90 180 180" className="wireframe" aria-hidden fill="none" stroke="currentColor">
      <g transform={shape === 1 ? undefined : 'rotate(-25)'}>
        {slices.map((i) => {
          if (shape === 0) {
            const radius = Math.sqrt(65 ** 2 - (i * 7) ** 2).toFixed(2)
            return (
              <g key={i}>
                <ellipse
                  rx={radius}
                  ry={radius}
                  transform={'translate(0 ' + i * 6.65 + ') scale(1 .31)'}
                />
                {i > 0 && <ellipse rx={i * 7} ry="65" />}
              </g>
            )
          }
          if (shape === 1)
            return (
              <path key={i} d="M-71 0 0-34 71 0 0 34Z" transform={'translate(0 ' + i * 4.15 + ')'} />
            )
          return <ellipse key={i} cy={i * 6.7} rx={15 + i * i * 0.48} ry={6 + i * i * 0.13} />
        })}
      </g>
    </svg>
  )
}

export function Statistics() {
  return (
    <section id="stats" className="wrap statistics" aria-label="Statistics" data-reveal>
      <div className="metric-header" data-enter>
        <h2 className="kicker">By the numbers</h2>
        <i aria-hidden />
        {statistics.sample && <span className="sample">Sample figures</span>}
      </div>
      <div className="metric-grid">
        {metrics.map(({ name, value, color }, i) => (
          <Tilt className="metric" key={name}>
            <div className="metric-inner" style={{ '--tone': color } as CSSProperties}>
              <Wireframe shape={i} />
              <p className="metric-value">
                <span data-count={value} aria-hidden>
                  {value.toLocaleString('en-US')}
                </span>
                <span className="sr-only">{value.toLocaleString('en-US')}</span>
                <sup>+</sup>
              </p>
              <h3>{name}</h3>
            </div>
          </Tilt>
        ))}
      </div>
    </section>
  )
}

const icons: Record<string, SimpleIcon> = {
  React: siReact,
  TypeScript: siTypescript,
  'Next.js': siNextdotjs,
  'Node.js': siNodedotjs,
  'Tailwind CSS': siTailwindcss,
  JavaScript: siJavascript,
  Git: siGit,
  Figma: siFigma,
  'Three.js': siThreedotjs,
  GSAP: siGsap,
  HTML5: siHtml5,
  CSS: siCss,
  WebGL: siWebgl,
  'Framer Motion': siFramer,
}
const tints: Record<string, string> = {
  'Next.js': '#f6f8ff',
  'Three.js': '#cfe3ff',
  CSS: '#bf92ff',
  WebGL: '#ff7181',
  TypeScript: '#519bff',
  'Framer Motion': '#b69cff',
  Figma: '#ff826f',
}

function Technology({ name }: { name: string }) {
  const icon = icons[name]
  return (
    <li>
      {icon ? (
        <svg viewBox="0 0 24 24" aria-hidden fill={tints[name] || '#' + icon.hex}>
          <path d={icon.path} />
        </svg>
      ) : (
        <CodeXml aria-hidden />
      )}
      {name}
    </li>
  )
}

const middle = Math.ceil(profile.tools.length / 2)
const rows = [profile.tools.slice(0, middle), profile.tools.slice(middle)]

export function TechStack() {
  const [paused, setPaused] = useState(false)
  const rails = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = rails.current!
    const observer = new IntersectionObserver(([entry]) => {
      el.dataset.visible = String(entry.isIntersecting)
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return (
    <section id="stack" className="wrap section" data-reveal>
      <div className="stack-top">
        <Heading index="04" label="Technologies" title="My tech stack" />
        <button
          className="stack-toggle"
          aria-label={paused ? 'Play tech stack' : 'Pause tech stack'}
          onClick={() => setPaused((v) => !v)}
          data-enter
        >
          {paused ? <Play size={15} /> : <Pause size={15} />}
          <span>{paused ? 'Play' : 'Pause'}</span>
        </button>
      </div>
      <div className="stack-stage" data-enter>
        <div className="stack-rails" ref={rails} data-paused={paused}>
          {rows.map((names, row) => (
            <div className="stack-row" key={row}>
              {[0, 1].map((copy) => (
                <ul aria-hidden={copy === 1} key={copy}>
                  {names.map((name) => (
                    <Technology key={name} name={name} />
                  ))}
                </ul>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
