'use client'

import { useContext, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { AmbientPaused } from './ambient'
import { canMorph } from './morph'
import { ProjectCover, ProjectTags } from './projects'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, ArrowRight, X, CornerDownLeft, Search, Github } from 'lucide-react'
import { profile, projects, sections, type Project } from '@/content/portfolio'

export type Panel = 'menu' | 'palette' | Project | null

// Keep the two most common destinations first when the search field is empty.
const quickLinks = ['home', 'projects']
const aliases: Record<string, string> = {
  feedback: 'feedback recommendations reviews',
  pixels: 'pixels html css dom tree layout paint browser rendering',
  pathfinder: 'pathfinder pathfinding algorithms a* bfs breadth-first search maze',
}
const paletteSections = [
  ...sections.filter((s) => quickLinks.includes(s.id)),
  ...sections.filter((s) => !quickLinks.includes(s.id)),
]

function ProjectDetails({ project: p }: { project: Project }) {
  return (
    <article className="case" style={{ '--tone': p.color } as CSSProperties}>
      <ProjectCover project={p} />
      <div className="case-content">
        <p className="kicker">
          {p.concept ? 'Concept project' : 'Project'} / {p.category}
        </p>
        <div className="case-title">
          <h2 id="dialog-title">{p.name}</h2>
          <ProjectTags tags={p.tags} />
        </div>
        {(['challenge', 'approach', 'outcome'] as const).map((key) => (
          <div key={key}>
            <h3>{key}</h3>
            <p className="muted">{p[key]}</p>
          </div>
        ))}
        <div className="flex flex-wrap gap-4">
          {p.website && (
            <a href={p.website} className="action secondary" target="_blank" rel="noopener noreferrer">
              Live site <ArrowUpRight size={16} />
            </a>
          )}
          {p.source && (
            <a href={p.source} className="action secondary" target="_blank" rel="noopener noreferrer">
              Source <Github size={16} />
            </a>
          )}
        </div>
      </div>
    </article>
  )
}

type Props = { panel: NonNullable<Panel>; open: (next: Panel) => void; toggleEffects: () => void }

export default function Overlay({ panel, open, toggleEffects }: Props) {
  const still = useContext(AmbientPaused)
  const reduced = useReducedMotion()
  const dialog = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState('')
  const [index, setIndex] = useState(0)
  const [copied, setCopied] = useState('')
  const palette = panel === 'palette'
  const menu = panel === 'menu'
  const actions = [
    ...paletteSections.map((s) => ({
      name: s.label,
      kind: 'Section',
      run: () => jump(s.id),
      aliases: aliases[s.id] ?? s.id,
    })),
    ...projects.map((p) => ({ name: p.name, kind: 'Project', run: () => open(p) })),
    ...(reduced
      ? []
      : [
          {
            name: still ? 'Resume ambient effects' : 'Pause ambient effects',
            aliases: 'animation motion background',
            kind: 'Action',
            run: () => {
              toggleEffects()
              open(null)
            },
          },
        ]),
    ...(profile.email
      ? [
          {
            name: 'Copy email',
            kind: 'Action',
            run: async () => {
              try {
                await navigator.clipboard.writeText(profile.email)
                setCopied('Email copied')
              } catch {
                setCopied(profile.email)
              }
            },
          },
        ]
      : []),
    ...profile.socials.map((s) => ({
      name: s.name,
      kind: 'Social',
      run: () => window.open(s.href, '_blank', 'noopener,noreferrer'),
    })),
    ...(profile.resume
      ? [
          {
            name: 'Download résumé',
            kind: 'Action',
            run: () => {
              const a = document.createElement('a')
              a.href = profile.resume
              a.download = ''
              a.click()
            },
          },
        ]
      : []),
  ].filter((a) =>
    [a.name, a.kind, 'aliases' in a ? a.aliases : '']
      .join(' ')
      .toLowerCase()
      .includes(query.toLowerCase().trim()),
  )
  // Close before React removes the dialog so the browser can restore focus.
  useLayoutEffect(() => {
    const el = dialog.current!
    el.showModal()
    if (palette) el.querySelector('input')?.focus()
    return () => el.close()
  }, [palette])
  useEffect(() => {
    dialog.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' })
  }, [index])
  function jump(id: string) {
    open(null)
    requestAnimationFrame(() => {
      const dest = document.getElementById(id)
      if (!dest) return
      dest.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' })
      history.pushState(null, '', '#' + id)
      const focus = id === 'assistant' ? document.getElementById('question') : dest
      if (focus === dest) dest.tabIndex = -1
      focus?.focus({ preventScroll: true })
    })
  }
  return (
    <dialog
      ref={dialog}
      data-lenis-prevent
      aria-labelledby="dialog-title"
      className={menu ? 'menu-modal' : palette ? 'palette-modal' : 'project-modal'}
      onCancel={(e) => {
        e.preventDefault()
        open(null)
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) open(null)
      }}
    >
      <motion.div
        initial={(typeof panel === 'string' || !canMorph()) && { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24 }}
      >
        <button aria-label="Close dialog" className="dismiss" onClick={() => open(null)}>
          <X size={19} />
        </button>
        {menu ? (
          <nav className="mobile-links">
            <h2 id="dialog-title" className="kicker">
              Navigation
            </h2>
            {sections.map((s) => (
              <button key={s.id} onClick={() => jump(s.id)}>
                {s.label}
                <ArrowUpRight />
              </button>
            ))}
          </nav>
        ) : palette ? (
          <div>
            <h2 id="dialog-title" className="sr-only">
              Command palette
            </h2>
            <div className="palette-input">
              <Search size={20} />
              <input
                placeholder="Search projects and actions…"
                aria-label="Search commands"
                role="combobox"
                aria-controls="commands"
                aria-expanded
                aria-autocomplete="list"
                aria-activedescendant={actions.length ? 'item-' + index : undefined}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setIndex(0)
                  setCopied('')
                }}
                onKeyDown={(e) => {
                  if (!actions.length || e.nativeEvent.isComposing) return
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    actions[index]?.run()
                  }
                  if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
                    e.preventDefault()
                    setIndex(
                      (index + (e.key === 'ArrowDown' ? 1 : -1) + actions.length) % actions.length,
                    )
                  }
                }}
              />
            </div>
            <div id="commands" role="listbox" aria-label="Commands" className="commands">
              {actions.map((a, i) => (
                <button
                  key={a.kind + a.name}
                  id={'item-' + i}
                  role="option"
                  aria-selected={i === index}
                  tabIndex={-1}
                  onMouseMove={() => setIndex(i)}
                  onClick={a.run}
                >
                  <ArrowRight size={16} />
                  {a.name}
                  <small>{a.kind}</small>
                </button>
              ))}
            </div>
            {!actions.length && <p className="px-6 pb-5">No matching commands.</p>}
            <div className="palette-foot" role="status">
              {copied || (
                <>
                  ↑ ↓ Navigate <CornerDownLeft size={13} /> Select <span>Esc Close</span>
                </>
              )}
            </div>
          </div>
        ) : (
          <ProjectDetails project={panel} />
        )}
      </motion.div>
    </dialog>
  )
}
