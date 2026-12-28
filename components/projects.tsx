'use client'

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type TransitionEvent,
} from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { ArrowUpRight, Globe2, LayoutGrid, PanelsTopLeft, ShoppingBag } from 'lucide-react'
import { projects, type Project } from '@/content/portfolio'
import { Branches } from './diagrams'
import { drawLines, paintGlow } from './line-drawing'
import { morph } from './morph'
import { Heading } from './sections'
import { TechnologyIcon } from './technology'

const categories = {
  All: LayoutGrid,
  'Web apps': PanelsTopLeft,
  'E-commerce': ShoppingBag,
  Websites: Globe2,
}
type Filter = 'All' | Project['group']
const filters: Filter[] = ['All', ...new Set(projects.map((p) => p.group))]

type Cover = {
  project: Project
  alt?: string
  onLoad?: (picture: HTMLImageElement) => void
  onError?: () => void
}
export function ProjectCover({ project, alt = project.alt, onLoad, onError }: Cover) {
  return (
    <picture className="project-art" data-cover={project.name}>
      {project.mobileCover && <source media="(max-width: 760px)" srcSet={project.mobileCover} />}
      <Image
        width={1200}
        height={720}
        src={project.cover}
        alt={alt}
        onLoad={(event) => onLoad?.(event.currentTarget)}
        onError={onError}
      />
    </picture>
  )
}

export function ProjectTags({ tags }: Pick<Project, 'tags'>) {
  return (
    <div className="tags project-tags">
      {tags.map((tag) => (
        <span key={tag}>
          <TechnologyIcon name={tag} />
          {tag}
        </span>
      ))}
    </div>
  )
}

// A cover waits as a drawing of its own lines. Once it is in view, a light passes over it and turns
// it into the finished screen, which then lights up its surroundings.
function Screen({ project }: { project: Project }) {
  const screen = useRef<HTMLDivElement>(null)
  const lines = useRef<HTMLCanvasElement>(null)
  const glow = useRef<HTMLCanvasElement>(null)
  const [drawn, setDrawn] = useState(false)
  const [state, setState] = useState<'waiting' | 'lighting' | 'on'>('on')

  // The static page shows finished covers, and so does a cover that is on the screen already.
  useEffect(() => {
    const el = screen.current!
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (el.getBoundingClientRect().top < innerHeight) return
    setState('waiting')
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setState('lighting')
        observer.disconnect()
      },
      { rootMargin: '0px 0px -30%' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const settle = (event: TransitionEvent) => {
    if (event.propertyName === '--lit') setState('on')
  }

  return (
    <div
      className="screen"
      ref={screen}
      data-state={state === 'lighting' && !drawn ? 'waiting' : state}
      onTransitionEnd={settle}
      onTransitionCancel={settle}
    >
      <canvas className="screen-glow" ref={glow} aria-hidden />
      <div className="screen-frame">
        <ProjectCover
          project={project}
          onLoad={(picture) => {
            paintGlow(picture, glow.current!)
            drawLines(picture, lines.current!, project.color)
            setDrawn(true)
          }}
          // A missing picture has no lines, and its description should not stay in the dark.
          onError={() => setDrawn(true)}
        />
        <canvas className="screen-lines" ref={lines} aria-hidden />
        <i className="screen-light" />
      </div>
    </div>
  )
}

export default function Projects({ open }: { open: (project: Project) => void }) {
  const [filter, setFilter] = useState<Filter>('All')
  const visible = projects.filter((project) => filter === 'All' || project.group === filter)

  // On a finished cover, the mouse carries a lens that shows the lines underneath.
  function look(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== 'mouse') return
    const screen = event.currentTarget.querySelector<HTMLElement>('.screen')!
    const { left, top, right, bottom } = screen.getBoundingClientRect()
    const { clientX: x, clientY: y } = event
    screen.toggleAttribute('data-lens', x > left && x < right && y > top && y < bottom)
    screen.style.setProperty('--x', x - left + 'px')
    screen.style.setProperty('--y', y - top + 'px')
  }

  return (
    <section className="section wrap" id="projects" data-reveal>
      <div className="project-heading">
        <Heading index="02" label="Selected work" title="Web projects" />
        <div data-enter>
          <Branches />
        </div>
      </div>
      <div className="project-toolbar" data-enter>
        <div className="project-filters" role="group" aria-label="Filter projects">
          {filters.map((name) => {
            const Icon = categories[name]
            return (
              <button
                key={name}
                aria-pressed={filter === name}
                onClick={() => morph('glide', () => setFilter(name))}
              >
                {filter === name && <motion.i layoutId="project-filter" />}
                <Icon size={16} aria-hidden />
                {name}
              </button>
            )
          })}
        </div>
        <span role="status" aria-atomic="true">
          {String(visible.length).padStart(2, '0')} {visible.length === 1 ? 'project' : 'projects'}
        </span>
      </div>
      <div className="project-grid" data-enter>
        {projects.map((p, i) => (
          <article
            key={p.name}
            className="project"
            hidden={!visible.includes(p)}
            data-large={p === visible[0] || visible.length < 3}
            style={{ '--tone': p.color, '--screen': 'screen-' + i, '--words': 'words-' + i } as CSSProperties}
            onPointerMove={look}
            onPointerLeave={(event) => event.currentTarget.firstElementChild!.removeAttribute('data-lens')}
          >
            <Screen project={p} />
            <div className="project-info">
              <div className="project-meta">
                {p.category}
                {p.concept && <span>Concept</span>}
              </div>
              <h3>
                <button onClick={() => open(p)} aria-haspopup="dialog">
                  <span className="sr-only">View </span>
                  {p.name}
                </button>
                <ArrowUpRight aria-hidden />
              </h3>
              <p>{p.summary}</p>
              <ProjectTags tags={p.tags} />
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
