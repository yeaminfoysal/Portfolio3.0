'use client'

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type PointerEvent,
} from 'react'
import Image from 'next/image'
import { ArrowUpRight, Pause, Play } from 'lucide-react'
import { projects, thisSite, type Project } from '@/content/portfolio'
import { useMotionPreference } from './ambient'
import { ProjectCover } from './projects'
import { Heading } from './sections'
import type { Graph } from './tech-graph'
import { TechnologyIcon, toolTone } from './technology'

// A technology is chosen by its name and a project by its row.
type Choice = string | number | null
type Entry = typeof thisSite & { project?: Project }

const entries: Entry[] = [thisSite, ...projects.map((project) => ({ ...project, project }))]
const list = new Intl.ListFormat('en')
const tone = (color: string) => ({ '--tone': color }) as CSSProperties

// Bending both control points makes the line swing like a string that is held at its ends.
function curve(width: number, from: number, to: number, bend = 0) {
  return `M0 ${from}C${width / 2} ${from + bend} ${width / 2} ${to + bend} ${width} ${to}`
}

// How much of its height a line has covered at a distance across. Both run from 0 to 1.
function progress(across: number) {
  let t = across
  for (let i = 0; i < 4; i++) t -= (1.5 * t * (1 - t) + t ** 3 - across) / (1.5 - 3 * t + 3 * t * t)
  return t * t * (3 - 2 * t)
}

function Strings({
  side,
  rows,
  active,
  mirrored,
  reduced,
}: {
  side: Graph['sides'][number]
  rows: Entry[]
  active: Choice
  mirrored: boolean
  reduced: boolean
}) {
  const box = useRef<HTMLDivElement>(null)
  const pluck = useRef<(line: number, speed: number) => void>(null)
  const pointer = useRef<{ x: number; y: number }>(null)
  const [{ width, height }, setSize] = useState({ width: 270, height: 580 })
  const count = rows.length

  useEffect(() => {
    const observer = new ResizeObserver(([{ contentRect }]) => {
      setSize({ width: contentRect.width, height: contentRect.height })
    })
    observer.observe(box.current!)
    return () => observer.disconnect()
  }, [])

  // Move the plucked strings outside React until they come to rest. A layout effect stops them as
  // soon as the size changes. Any later and they would put a line back to its old length.
  useLayoutEffect(() => {
    const groups = [...box.current!.querySelectorAll('g')]
    const strings = side.links.map(([tool, row], i) => ({
      group: groups[i],
      from: ((tool + 0.5) / side.tools.length) * height,
      to: ((row + 0.5) / count) * height,
      bend: 0,
      speed: 0,
    }))
    let frame = 0
    let last = 0
    function swing(now: number) {
      const seconds = Math.min((now - last) / 1000, 1 / 40)
      last = now
      frame = 0
      for (const string of strings) {
        if (!string.bend && !string.speed) continue
        string.speed -= (string.bend * 850 + string.speed * 4.6) * seconds
        string.bend += string.speed * seconds
        const energy = Math.hypot(string.bend * 30, string.speed)
        if (energy < 6) string.bend = string.speed = 0
        else frame = 1
        string.group.style.setProperty('--swing', Math.min(1, energy / 360).toFixed(3))
        const line = curve(width, string.from, string.to, string.bend)
        for (const path of string.group.children) path.setAttribute('d', line)
      }
      if (frame) frame = requestAnimationFrame(swing)
    }
    pluck.current = (line, speed) => {
      strings[line].speed += speed
      if (frame) return
      last = performance.now()
      frame = requestAnimationFrame(swing)
    }
    return () => cancelAnimationFrame(frame)
  }, [side, count, width, height])

  // Lines ring when they light up. Short ones would hardly show it, and phones would pay for it.
  useEffect(() => {
    if (reduced || active === null || box.current!.clientWidth < 100) return
    side.links.forEach(([tool, row], i) => {
      if (row === active || side.tools[tool] === active) pluck.current?.(i, i % 2 ? 190 : -190)
    })
  }, [active, side, reduced])

  // Pluck every line that lies between the last two pointer positions.
  function cross(event: PointerEvent) {
    if (reduced || event.pointerType !== 'mouse') return
    const area = event.currentTarget.getBoundingClientRect()
    const across = Math.min(1, Math.max(0, (event.clientX - area.left) / area.width))
    const next = { x: mirrored ? 1 - across : across, y: (event.clientY - area.top) / area.height }
    const before = pointer.current
    pointer.current = next
    if (!before) return
    const [was, is] = [progress(before.x), progress(next.x)]
    const push = 140 + Math.hypot((next.x - before.x) * width, (next.y - before.y) * height) * 14
    side.links.forEach(([tool, row], i) => {
      const from = (tool + 0.5) / side.tools.length
      const rise = (row + 0.5) / count - from
      const above = before.y - from - rise * was
      const below = next.y - from - rise * is
      if (above * below < 0) pluck.current?.(i, Math.sign(below) * Math.min(push, 460))
    })
  }

  return (
    <div
      className="stack-lines"
      data-mirrored={mirrored}
      ref={box}
      onPointerMove={cross}
      onPointerLeave={() => (pointer.current = null)}
    >
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" fill="none" aria-hidden>
        {side.links.map(([tool, row], i) => {
          const line = curve(
            width,
            ((tool + 0.5) / side.tools.length) * height,
            ((row + 0.5) / count) * height,
          )
          const lit = row === active ? 'project' : side.tools[tool] === active ? 'tool' : undefined
          return (
            <g key={i} data-lit={lit} style={{ ...tone(rows[row].color), '--i': i } as CSSProperties}>
              <path className="stack-line" d={line} pathLength="100" />
              <path className="stack-light" d={line} pathLength="100" />
              <path className="stack-pulse loop" d={line} pathLength="100" />
            </g>
          )
        })}
      </svg>
    </div>
  )
}

export default function TechStack({ graph, open }: { graph: Graph; open: (project: Project) => void }) {
  const reduced = useMotionPreference()
  const stage = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const [drawn, setDrawn] = useState(true)
  const [paused, setPaused] = useState(false)
  const [beat, setBeat] = useState(-1)
  const [hovered, setHovered] = useState<Choice>(null)
  const [pinned, setPinned] = useState<Choice>(null)

  const rows = graph.rows.map((name) => entries.find((entry) => entry.name === name)!)
  const held = hovered ?? pinned
  const active = held ?? (reduced || beat < 0 ? null : beat % rows.length)
  const touring = visible && !paused && !reduced && held === null
  const lit = new Set<Choice>([active])
  for (const { tools, links } of graph.sides) {
    for (const [tool, row] of links) {
      if (row === active) lit.add(tools[tool])
      if (tools[tool] === active) lit.add(row)
    }
  }

  useEffect(() => {
    let seen = false
    const observer = new IntersectionObserver(
      ([{ isIntersecting, boundingClientRect: { top, bottom } }]) => {
        seen ||= isIntersecting || (top < innerHeight && bottom > 0)
        setVisible(isIntersecting)
        // Draw the lines on the first visit, unless the page opened with them already in view.
        setDrawn(seen)
      },
      { rootMargin: '0px 0px -35%' },
    )
    observer.observe(stage.current!)
    return () => observer.disconnect()
  }, [])
  // Until someone chooses, show what each project uses, one after another.
  useEffect(() => {
    if (!touring) return
    const timer = setTimeout(() => setBeat((n) => n + 1), beat < 0 ? 1300 : 2800)
    return () => clearTimeout(timer)
  }, [touring, beat])

  const node = (choice: string | number) => ({
    'data-lit': lit.has(choice),
    'data-chosen': active === choice,
    onPointerEnter: (event: PointerEvent) => {
      if (event.pointerType === 'mouse') setHovered(choice)
    },
    onFocus: (event: FocusEvent) => {
      if (event.target.matches(':focus-visible')) setHovered(choice)
    },
    // The choice waits for the focus to come back from a dialog.
    onBlur: ({ relatedTarget }: FocusEvent) => {
      if (!relatedTarget?.closest('dialog')) setHovered(null)
    },
  })
  const pin = (choice: string | number) => ({
    'aria-pressed': pinned === choice,
    onClick: () => setPinned(pinned === choice ? null : choice),
  })
  const [left, right] = graph.sides.map((side, i) => ({
    tools: (
      <ul className="stack-tools" aria-label={i ? 'More technologies' : 'Technologies'}>
        {side.tools.map((name, tool) => {
          const users = side.links.filter((link) => link[0] === tool).map(([, row]) => rows[row].name)
          return (
            <li key={name} style={tone(toolTone(name))} data-linked={users.length > 0}>
              <button {...node(name)} {...pin(name)}>
                <TechnologyIcon name={name} />
                {name}
                {users.length > 0 && <span className="sr-only">, used in {list.format(users)}</span>}
              </button>
            </li>
          )
        })}
      </ul>
    ),
    lines: <Strings side={side} rows={rows} active={active} mirrored={i === 1} reduced={reduced} />,
  }))

  return (
    <section id="stack" className="wrap section" data-reveal>
      <div className="section-top">
        <div>
          <Heading index="06" label="Technologies" title="My tech stack" />
          <p className="muted" data-enter>
            Choose a technology to see which projects use it. Open a project to read its case study.
          </p>
        </div>
        <button
          className="section-toggle"
          aria-label={paused ? 'Play tech stack' : 'Pause tech stack'}
          onClick={() => setPaused(!paused)}
          data-enter
        >
          {paused ? <Play size={15} /> : <Pause size={15} />}
          <span>{paused ? 'Play' : 'Pause'}</span>
        </button>
      </div>
      <div
        className="stack-stage"
        ref={stage}
        role="group"
        aria-label="Technologies and the projects that use them"
        data-drawn={drawn || reduced}
        data-held={held !== null && lit.size > 1}
        data-paused={paused}
        onPointerLeave={() => setHovered(null)}
        data-enter
      >
        {left.tools}
        {left.lines}
        <ul className="stack-projects" aria-label="Projects">
          {rows.map(({ name, category, color, tags, project }, row) => (
            <li key={name} style={tone(color)}>
              <button
                {...node(row)}
                {...(project ? { 'aria-haspopup': 'dialog', onClick: () => open(project) } : pin(row))}
              >
                {project ? (
                  <ProjectCover project={project} alt="" />
                ) : (
                  <span className="project-art">
                    <Image src="/yf.svg" width={30} height={20} alt="" />
                  </span>
                )}
                <span className="stack-name">
                  {name} <small>{category}</small>
                </span>
                <span className="sr-only">, uses {list.format(tags)}</span>
                {project && <ArrowUpRight size={18} aria-hidden />}
              </button>
            </li>
          ))}
        </ul>
        {right.lines}
        {right.tools}
      </div>
    </section>
  )
}
