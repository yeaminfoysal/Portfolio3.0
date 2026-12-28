'use client'

import {
  useContext,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from 'react'
import { animate, cancelFrame, frame, motion, useMotionValue, useSpring } from 'framer-motion'
import { Pause, Play } from 'lucide-react'
import { services } from '@/content/portfolio'
import { AmbientPaused, useMotionPreference } from './ambient'
import { easings, type Curve } from './easing'
import { Heading } from './sections'
import { Build, Draw, Move, type Design } from './service-demos'

const demos = [Draw, Build, Move]
const [, easeOut, inAndOut, overshoot] = easings.map(({ curve }) => curve)
// The YF cursor gives the card a new look on every round. The last one is the look it starts with.
const looks: { radius: number; hue: number; curve: Curve }[] = [
  { radius: 44, hue: 340, curve: overshoot },
  { radius: 6, hue: 168, curve: easeOut },
  { radius: 32, hue: 48, curve: [0.9, 0.1, 0.4, 1] },
  { radius: 22, hue: 268, curve: inAndOut },
]
const start = looks[looks.length - 1]
const slow = { duration: 1.4, ease: 'easeInOut' } as const
const wait = (seconds: number) => new Promise((resolve) => setTimeout(resolve, seconds * 1000))

const rewind = (clock: Design['clock']) => animate(clock, 0, { duration: 0.55, ease: 'easeInOut' })
const run = (clock: Design['clock']) => animate(clock, 1, { duration: 1.8, ease: 'linear' })

// A change to the card reaches the second panel a moment later, and the third one after that.
function Panel({
  index,
  design: { radius, hue },
  reduced,
  children,
}: {
  index: number
  design: Design
  reduced: boolean
  children: ReactNode
}) {
  const panel = useRef<HTMLElement>(null)
  const spring = { stiffness: Math.max(75, 185 - index * 55), damping: 20 }
  const lateRadius = useSpring(radius, spring)
  const lateHue = useSpring(hue, spring)
  const follows = index > 0 && !reduced
  const corner = follows ? lateRadius : radius
  const color = follows ? lateHue : hue

  // New colors repaint the whole panel, so one that is off the screen waits until it comes back.
  // Small steps in the color save repaints and can't be seen.
  useEffect(() => {
    const { style } = panel.current!
    const step = follows ? 2 : 1
    let seen = false
    function paint() {
      if (!seen) return
      style.setProperty('--radius', String(Math.round(corner.get())))
      style.setProperty('--hue', String(Math.round(color.get() / step) * step))
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        seen = entry.isIntersecting
        paint()
      },
      { rootMargin: '20% 0px' },
    )
    observer.observe(panel.current!)
    const stops = [corner.on('change', paint), color.on('change', paint)]
    return () => {
      observer.disconnect()
      stops.forEach((stop) => stop())
    }
  }, [corner, color, follows])
  return (
    <article
      ref={panel}
      className={'service service-' + index}
      style={{ '--radius': start.radius, '--hue': start.hue } as CSSProperties}
      data-enter
    >
      {children}
    </article>
  )
}

export default function Services() {
  const reduced = useMotionPreference()
  const still = useContext(AmbientPaused)
  const bench = useRef<HTMLDivElement>(null)
  const shown = useRef<boolean[]>([])
  const act = useRef(0)
  const runs = useRef(0)
  const running = useRef(false)
  const [visible, setVisible] = useState(false)
  const [auto, setAuto] = useState(true)
  const [near, setNear] = useState(false)
  const [holding, setHolding] = useState<string>()
  const x = useMotionValue(0)
  const y = useMotionValue(0)

  const radius = useMotionValue(start.radius)
  const hue = useMotionValue(start.hue)
  const room = useMotionValue(1)
  const curve = useMotionValue(start.curve)
  const clock = useMotionValue(1)
  const ready = auto && visible && !reduced && !still
  const touring = ready && !near
  const yielding = ready && near

  useEffect(() => {
    const boards = [...bench.current!.querySelectorAll('[data-demo]')]
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, intersectionRatio } of entries) {
          shown.current[boards.indexOf(target)] = intersectionRatio >= 0.7
        }
        setVisible(shown.current.includes(true))
      },
      { threshold: 0.7, rootMargin: '-90px 0px 0px' },
    )
    boards.forEach((board) => observer.observe(board))
    return () => observer.disconnect()
  }, [])

  // The YF cursor works on one demo after another, and skips those that are off the screen.
  useEffect(() => {
    if (!touring) return
    const space = bench.current!
    if (!x.get()) {
      x.set(space.clientWidth / 2)
      y.set(space.clientHeight / 2)
    }
    let live = true
    let held = ''
    let tasks: { stop: () => void }[] = []
    // Whatever still waits for a step when the tour stops never goes on.
    const step = (task: { then: (done: () => void) => unknown }) =>
      new Promise<void>((resolve) => void task.then(() => live && resolve()))
    const move = (task: ReturnType<typeof animate>) => {
      tasks.push(task)
      return step(task)
    }
    function locate(grip: string) {
      const area = space.getBoundingClientRect()
      const box = space.querySelector(grip)!.getBoundingClientRect()
      const across = grip === color ? 9 + ((box.width - 18) * hue.get()) / 360 : box.width / 2
      return { x: box.left - area.left + across, y: box.top - area.top + box.height / 2 }
    }
    // Go to a handle, hold it and stay with it while the value changes.
    async function work(grip: string, change: () => Promise<void>) {
      const to = locate(grip)
      const duration = Math.min(1.15, 0.5 + Math.hypot(to.x - x.get(), to.y - y.get()) / 1100)
      void move(animate(x, to.x, { duration, ease: [0.55, 0, 0.1, 1] }))
      await move(animate(y, to.y, { duration, ease: [0.3, 0, 0.25, 1] }))
      await step(wait(0.12))
      held = grip
      setHolding(/\w+/.exec(grip)![0])
      await step(wait(0.16))
      await change()
      held = ''
      setHolding(undefined)
      await step(wait(0.3))
    }
    async function bend(handle: number, to: Curve) {
      const from = curve.get()
      await move(
        animate(0, 1, {
          ...slow,
          duration: 1.1,
          onUpdate: (t) =>
            curve.set(from.map((n, i) => (i >> 1 === handle ? n + (to[i] - n) * t : n)) as Curve),
        }),
      )
    }
    const color = '.draw-bar input'
    const acts = [
      async (look: (typeof looks)[number]) => {
        await work('.draw-corner', () => move(animate(radius, look.radius, slow)))
        await work(color, () => move(animate(hue, look.hue, slow)))
      },
      async () => {
        await work('.build-edge', async () => {
          await move(animate(room, 0, { duration: 2.1, ease: [0.5, 0, 0.3, 1] }))
          await step(wait(1))
          await move(animate(room, 1, { duration: 1.9, ease: [0.5, 0, 0.3, 1] }))
        })
      },
      async (look: (typeof looks)[number]) => {
        await work('.plot-grip', () => bend(0, look.curve))
        await work('.plot-grip ~ .plot-grip', () => bend(1, look.curve))
        for (let i = 0; i < 2; i++) {
          await move(rewind(clock))
          await step(wait(0.2))
          await move(run(clock))
          await step(wait(0.6))
        }
      },
    ]
    async function tour() {
      await step(wait(1))
      while (live) {
        const demo = act.current % acts.length
        if (shown.current[demo]) {
          tasks = []
          await acts[demo](looks[Math.floor(act.current / acts.length) % looks.length])
        } else if (!shown.current.includes(true)) await step(wait(0.4))
        act.current++
      }
    }
    // Measure before this frame changes anything, or the browser has to lay out the page twice.
    const follow = () => {
      if (!held) return
      const spot = locate(held)
      x.set(spot.x)
      y.set(spot.y)
    }
    frame.read(follow, true)
    void tour()
    return () => {
      live = false
      cancelFrame(follow)
      tasks.forEach((task) => task.stop())
      setHolding(undefined)
    }
  }, [touring, x, y, radius, hue, room, curve, clock])

  // Show a new curve in action. Every further change adds more runs.
  async function replay() {
    runs.current = 3
    if (running.current || reduced) return
    running.current = true
    while (runs.current-- > 0) {
      await rewind(clock)
      await wait(0.2)
      await run(clock)
      await wait(0.7)
    }
    running.current = false
  }
  function notice(event: PointerEvent) {
    const control = (event.target as Element).closest('[role="slider"], input, button')
    if (event.pointerType === 'mouse') setNear(!!control)
  }

  const design = { radius, hue, room, curve, clock }
  return (
    <section id="services" className="section wrap" data-reveal>
      <div className="section-top">
        <div>
          <Heading index="07" label="Expertise" title="What I do" />
          <p className="muted" data-enter>
            One card runs through all three. Pull its corner, narrow its page, bend its curve.
          </p>
        </div>
        <button
          className="section-toggle"
          aria-label={auto ? 'Pause the YF cursor' : 'Play the YF cursor'}
          onClick={() => {
            runs.current = 0
            setAuto(!auto)
          }}
          data-enter
        >
          {auto ? <Pause size={15} /> : <Play size={15} />}
          <span>{auto ? 'Pause' : 'Play'}</span>
        </button>
      </div>
      <div
        className="services"
        ref={bench}
        data-holding={holding}
        onPointerOver={notice}
        onPointerLeave={() => setNear(false)}
        onFocus={(event) => setNear(event.target.matches(':focus-visible'))}
        onBlur={() => setNear(false)}
      >
        {services.map(({ name, text }, i) => {
          const Demo = demos[i]
          return (
            <Panel key={name} index={i} design={design} reduced={reduced}>
              <div className="service-copy">
                <h3>{name}</h3>
                <p className="muted">{text}</p>
              </div>
              {Demo && <Demo design={design} reduced={reduced} take={() => setAuto(false)} replay={replay} />}
            </Panel>
          )
        })}
        {!reduced && (
          <motion.div
            className="services-cursor"
            style={{ x, y }}
            data-on={touring || yielding}
            data-holding={!!holding}
            data-aside={yielding}
            aria-hidden
          >
            <svg viewBox="0 0 24 24">
              <path d="M3 3 20.500 9.700 12.700 12.700 9.700 20.500z" />
            </svg>
            <b>{yielding ? 'Your turn' : 'YF'}</b>
          </motion.div>
        )}
      </div>
    </section>
  )
}
