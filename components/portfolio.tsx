'use client'

import { useEffect, useState } from 'react'
import Mark from './mark'
import { ArrowUpRight, Command, Menu, Search } from 'lucide-react'
import { MotionConfig } from 'framer-motion'
import { AmbientPaused, Backdrop } from './ambient'
import { sections, type Project } from '@/content/portfolio'
import dynamic from 'next/dynamic'
import Hero from '@/components/hero'
import Pathfinder from '@/components/pathfinder'
import Pixels from '@/components/pixels'
import About from '@/components/about'
import { Contact } from '@/components/sections'
import Services from '@/components/services'
import Projects from '@/components/projects'
import { Statistics } from '@/components/technology'
import TechStack from '@/components/tech-stack'
import type { Graph } from '@/components/tech-graph'
import { Background } from '@/components/background'
import Testimonials from '@/components/testimonials'
import Assistant, { Sphere } from '@/components/assistant'
import Overlay, { type Panel } from '@/components/overlay'
import { morphCase } from '@/components/morph'

const PageMotion = dynamic(() => import('@/components/page-motion'), { ssr: false })

const navItems = sections.filter(({ id }) =>
  ['home', 'about', 'projects', 'lab', 'pathfinder', 'stack', 'experience'].includes(id),
)
const navGroup: Record<string, string> = {
  stats: 'home',
  pixels: 'lab',
  services: 'stack',
  education: 'experience',
  feedback: 'experience',
}

function Header({ open }: { open: (next: Panel) => void }) {
  const [current, setCurrent] = useState('home')
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const nodes = sections.map((s) => document.getElementById(s.id)!)
    const track = () => {
      setScrolled(scrollY > 24)
      const id = nodes.filter((el) => el.getBoundingClientRect().top <= innerHeight * 0.38).pop()?.id
      setCurrent(
        innerHeight + scrollY >= document.documentElement.scrollHeight - 5 ? 'contact' : id || 'home',
      )
    }
    track()
    window.addEventListener('scroll', track, { passive: true })
    window.addEventListener('resize', track)
    return () => {
      window.removeEventListener('scroll', track)
      window.removeEventListener('resize', track)
    }
  }, [])
  return (
    <header className={scrolled ? 'scrolled' : ''}>
      <div className="wrap bar">
        <a href="#home" aria-label="YF home" className="brand">
          <Mark />
        </a>
        <nav aria-label="Main navigation">
          {navItems.map((s) => (
            <a
              key={s.id}
              href={'#' + s.id}
              aria-current={(navGroup[current] ?? current) === s.id ? 'location' : undefined}
            >
              {s.label}
            </a>
          ))}
        </nav>
        <div className="bar-actions flex items-center">
          <button
            className="shortcut"
            onClick={() => open('palette')}
            aria-label="Open command palette"
            aria-keyshortcuts="Meta+K Control+K"
          >
            <Command size={15} />
            <span>K</span>
            <Search size={20} />
          </button>
          <a className="talk" href="#contact">
            Let’s talk <ArrowUpRight size={17} />
          </a>
          <button aria-label="Open navigation" className="hamburger" onClick={() => open('menu')}>
            <Menu size={23} />
          </button>
        </div>
      </div>
    </header>
  )
}

type Props = { children: React.ReactNode; graph: Graph; portrait: string }

export default function Portfolio({ children, graph, portrait }: Props) {
  const [panel, setPanel] = useState<Panel>(null)
  const [still, setStill] = useState(false)
  const toggleEffects = () => setStill((value) => !value)
  const open = (next: Panel) => {
    const project = [next, panel].find((value) => typeof value === 'object' && value)
    if (project) morphCase(project as Project, () => setPanel(next))
    else setPanel(next)
  }
  useEffect(() => {
    const shortcut = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        if (!e.repeat) setPanel((prev) => (prev === 'palette' ? null : 'palette'))
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [])
  return (
    <MotionConfig reducedMotion="user">
      <AmbientPaused.Provider value={still}>
        <a className="skip" href="#projects">
          Skip to work
        </a>
        <PageMotion locked={!!panel} />
        <Header open={open} />
        <Backdrop />
        <main>
          <Hero />
          <Statistics />
          <About code={portrait} />
          <Projects open={open} />
          {children}
          <Pixels />
          <Pathfinder />
          <TechStack graph={graph} open={open} />
          <Services />
          <Background />
          <Testimonials />
          <Assistant openProject={open} />
        </main>
        <Contact toggleEffects={toggleEffects} />
        <a
          href="#assistant"
          className="ask-float"
          onClick={() => document.getElementById('question')?.focus({ preventScroll: true })}
        >
          <Sphere small /> Ask YF <ArrowUpRight size={15} />
        </a>
        {panel && (
          <Overlay
            key={typeof panel === 'string' ? panel : panel.name}
            panel={panel}
            open={open}
            toggleEffects={toggleEffects}
          />
        )}
      </AmbientPaused.Provider>
    </MotionConfig>
  )
}
