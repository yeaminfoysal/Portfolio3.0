'use client'

import type { CSSProperties } from 'react'
import { CodeXml } from 'lucide-react'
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
  siMapbox,
  siSanity,
  siPostgresql,
  siShopify,
  siGraphql,
  siStripe,
  type SimpleIcon,
} from 'simple-icons'
import { statistics } from '@/content/portfolio'
import { Tilt } from './motion'
import { MotionCanvas } from './ambient'

const metrics = [
  { name: 'Clients', value: statistics.clients, color: '#619aff', shape: 'globe' },
  { name: 'Projects delivered', value: statistics.projects, color: '#65e1f7', shape: 'layers' },
  { name: 'Coding hours', value: statistics.hours, color: '#a696ff', shape: 'twist' },
] as const

export function Statistics() {
  return (
    <section id="stats" className="wrap statistics" aria-label="Statistics" data-reveal>
      <div className="metric-header" data-enter>
        <h2 className="kicker">By the numbers</h2>
        <i aria-hidden />
        {statistics.sample && <span className="sample">Sample figures</span>}
      </div>
      <div className="metric-grid">
        {metrics.map(({ name, value, color, shape }) => (
          <Tilt className="metric" key={name}>
            <div className="metric-inner" style={{ '--tone': color } as CSSProperties}>
              <MotionCanvas shape={shape} />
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
  Mapbox: siMapbox,
  Sanity: siSanity,
  PostgreSQL: siPostgresql,
  Shopify: siShopify,
  GraphQL: siGraphql,
  Stripe: siStripe,
}
const tints: Record<string, string> = {
  'Next.js': '#f6f8ff',
  'Three.js': '#cfe3ff',
  CSS: '#bf92ff',
  WebGL: '#ff7181',
  TypeScript: '#519bff',
  'Framer Motion': '#b69cff',
  Figma: '#ff826f',
  Mapbox: '#f6f8ff',
  Sanity: '#ff7669',
  PostgreSQL: '#80b8ff',
  GraphQL: '#ff77c5',
  Stripe: '#aba5ff',
}

export function toolTone(name: string) {
  return tints[name] ?? (icons[name] ? '#' + icons[name].hex : '#a5adbf')
}

export function TechnologyIcon({ name }: { name: string }) {
  const icon = icons[name]
  if (!icon) return <CodeXml aria-hidden />
  return (
    <svg viewBox="0 0 24 24" aria-hidden fill={toolTone(name)}>
      <path d={icon.path} />
    </svg>
  )
}
