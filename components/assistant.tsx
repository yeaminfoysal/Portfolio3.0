'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ArrowUp, Sparkles } from 'lucide-react'
import { useReducedMotion, motion } from 'framer-motion'
import { projects, questions, sections, type Project } from '@/content/portfolio'

export function Sphere({ small = false }: { small?: boolean }) {
  const node = useRef<HTMLCanvasElement>(null)
  const reduced = useReducedMotion()
  useEffect(() => {
    const canvas = node.current!
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const size = small ? 100 : 620
    canvas.width = canvas.height = size
    const n = small ? 270 : 2000
    const points = Array.from({ length: n }, (_, i) => {
      const y = (2 * i) / n - 1
      const r = Math.sqrt(1 - y * y)
      return [r * Math.cos(2.39996 * i), y, r * Math.sin(2.39996 * i)]
    })
    let frame = 0,
      last = -100,
      visible = false
    function draw(ms: number) {
      if (!ctx) return
      const t = ms * 0.00034
      ctx.clearRect(0, 0, size, size)
      ctx.save()
      ctx.translate(size / 2, size / 2)
      ctx.rotate(-0.35)
      for (const [x, y, z] of points) {
        const angle = t + 0.26 * Math.sin(t * 2 + 5 * y)
        const depth = z * Math.cos(angle) + x * Math.sin(angle)
        const scale = (size * (0.375 + 0.013 * Math.sin(t * 3 + 8 * y + 4 * x))) / (1 - depth * 0.2)
        ctx.fillStyle = depth > 0.7 ? '#ecfaff' : depth > 0 ? '#81d8ff' : '#4578ff'
        ctx.globalAlpha = 0.58 + 0.41 * depth
        const d = (small ? 2.65 : 3.2) + depth
        ctx.fillRect((x * Math.cos(angle) - z * Math.sin(angle)) * scale, y * scale, d, d)
      }
      ctx.restore()
    }
    function loop(ms: number) {
      if (ms - last > (small ? 65 : 32)) {
        draw(ms)
        last = ms
      }
      frame = requestAnimationFrame(loop)
    }
    function sync() {
      cancelAnimationFrame(frame)
      if (visible && !document.hidden && !reduced) frame = requestAnimationFrame(loop)
    }
    draw(0)
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    io.observe(canvas)
    document.addEventListener('visibilitychange', sync)
    return () => {
      io.disconnect()
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [small, reduced])
  return (
    <span className={'sphere' + (small ? ' tiny' : '')} aria-hidden>
      <canvas ref={node} />
    </span>
  )
}

type Answer = { query: string; text: string; section?: string; project?: Project }
export function answerFor(query: string): Answer {
  const words: string[] = query.toLowerCase().match(/[a-z0-9]+/g) || []
  const project = projects.find((p) => words.includes(p.name.split(' ')[0].toLowerCase()))
  if (project) return { query, text: project.outcome, project }
  const normalized = words.join(' ')
  const matches = questions
    .map((q) => {
      const terms = q.keywords.split(' ')
      const direct = normalized === q.prompt.toLowerCase().replace('?', '')
      const hire = q.section === 'contact' && /work (with you|together)|get in touch/.test(normalized)
      const score = direct || hire ? 100 : words.filter((w) => w !== 'do' && terms.includes(w)).length
      return { q, score }
    })
    .sort((a, b) => b.score - a.score)
  const best = matches[0]
  if (best?.score) return { query, text: best.q.answer, section: best.q.section }
  return {
    query,
    text: 'I can help with projects, skills, experience, and contact details. Try “What tools do you use?”',
  }
}

export default function Assistant({ openProject }: { openProject: (p: Project) => void }) {
  const [messages, setMessages] = useState<Answer[]>([])
  const [value, setValue] = useState('')
  const log = useRef<HTMLDivElement>(null)
  const field = useRef<HTMLInputElement>(null)
  function ask(query: string) {
    if (!query.trim()) return
    setMessages((prev) => [...prev.slice(-9), answerFor(query.trim())])
    setValue('')
    field.current?.focus({ preventScroll: true })
  }
  useEffect(() => {
    const list = log.current
    if (list) list.scrollTop = list.scrollHeight
  }, [messages])
  return (
    <section id="assistant" className="section wrap" data-reveal>
      <div className="ask-shell">
        <div className="orb-wrap" data-enter>
          <Sphere />
        </div>
        <div className="chat">
          <p className="kicker">
            <Sparkles size={15} /> Portfolio assistant
          </p>
          <h2>
            Ask YF<span>.</span>
          </h2>
          <div data-enter>
            <p className="muted">Search my work, skills, and experience with curated answers.</p>
            {messages.length > 0 && (
              <div
                ref={log}
                data-lenis-prevent
                className="chat-log"
                role="log"
                aria-label="Conversation"
              >
                {messages.map(({ query, text, section, project }, i) => (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} key={query + i}>
                    <p className="query">{query}</p>
                    <p>{text}</p>
                    {section && (
                      <a href={'#' + section}>
                        Go to {sections.find((s) => s.id === section)?.label} <ArrowRight size={15} />
                      </a>
                    )}
                    {project && (
                      <button onClick={() => openProject(project)}>
                        View {project.name} <ArrowRight size={15} />
                      </button>
                    )}
                  </motion.div>
                ))}
              </div>
            )}
            <div className="suggestions">
              {questions.slice(1, 4).map((q) => (
                <button key={q.prompt} onClick={() => ask(q.prompt)}>
                  {q.prompt}
                </button>
              ))}
            </div>
            <form
              className="search-field"
              onSubmit={(e) => {
                e.preventDefault()
                ask(value)
              }}
            >
              <input
                id="question"
                ref={field}
                placeholder="Ask a question…"
                aria-label="Ask a question"
                value={value}
                maxLength={240}
                onChange={(e) => setValue(e.target.value)}
              />
              <button disabled={!value.trim()} aria-label="Send question">
                <ArrowUp size={19} />
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}
