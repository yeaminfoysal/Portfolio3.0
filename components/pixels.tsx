'use client'

import {
  Fragment,
  useContext,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from 'react'
import { animate, motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { Pause, Play } from 'lucide-react'
import { AmbientPaused, useMotionPreference } from './ambient'
import { measure, nodes, paintShapes, type Geometry, type NodeId } from './layers'
import { Heading } from './sections'

const layers = ['Source', 'DOM tree', 'Layout', 'Pixels']
const views = [
  { label: 'All', layer: null },
  { label: 'Source', layer: 0 },
  { label: 'Tree', layer: 1 },
  { label: 'Layout', layer: 2 },
  { label: 'Pixels', layer: 3 },
]
const source: [NodeId, number, string][] = [
  ['article', 0, '<article class="card">'],
  ['img', 1, '<img src="harbor.svg" alt="">'],
  ['div', 1, '<div class="copy">'],
  ['h3', 2, '<h3>Last ferry</h3>'],
  ['p', 2, '<p>Leaves at 18:40.</p>'],
  ['button', 2, '<button>Save a seat</button>'],
  ['div', 1, '</div>'],
  ['article', 0, '</article>'],
]
const colors = [
  { name: 'Violet', value: '#3a1c7c' },
  { name: 'Blue', value: '#0c3c96' },
  { name: 'Green', value: '#07594f' },
]
// The first layer that has to run again after each kind of change.
const properties = [
  { name: 'flex-direction', values: ['row', 'column'], from: 2, result: 'Layout and paint ran again.' },
  {
    name: 'background',
    values: colors.map(({ value }) => value),
    from: 3,
    result: 'Only paint ran again. Every box kept its place.',
  },
  {
    name: 'transform',
    values: ['none', 'rotate(-7deg)'],
    from: 4,
    result: 'No layout and no paint. The finished card just turned.',
  },
]
const tones = Object.fromEntries(nodes.map(({ id, tone }) => [id, tone])) as Record<NodeId, string>

type Traced = { active: NodeId | null }
const mark = (id: NodeId, active: NodeId | null) => ({
  'data-node': id,
  'data-on': active === id,
  style: { '--tone': tones[id] } as CSSProperties,
})

function Source({ active }: Traced) {
  return (
    <div className="sheet">
      <p className="sheet-file">card.html</p>
      {source.map(([id, depth, code], line) => {
        const props = mark(id, active)
        return (
          <p key={line} {...props} style={{ ...props.style, paddingLeft: 0.9 + depth * 1.25 + 'em' }}>
            {code.split(/(<\/?|>|"[^"]*"|\w+(?==))/).map((part, i, parts) => {
              const kind =
                i % 2 === 0
                  ? parts[i - 1]?.[0] === '<' ? 'tag' : 'text'
                  : part[0] === '"' ? 'value' : /\w/.test(part) ? 'attribute' : 'bracket'
              return part && <span key={i} className={kind}>{part}</span>
            })}
          </p>
        )
      })}
    </div>
  )
}

function Tree({ active, trace }: Traced & { trace: (id: NodeId | null) => void }) {
  return (
    <div className="tree">
      <svg viewBox="0 0 26 18" fill="none" aria-hidden>
        {nodes.map(({ id, tone, x, y, parent, text }) => {
          const from = parent === null ? null : nodes[parent]
          return (
            <g key={id} stroke={tone} data-on={active === id}>
              {from && (
                <path d={`M${from.x} ${from.y + 1}C${from.x} ${y - 1.6} ${x} ${y - 2.8} ${x} ${y - 1}`} />
              )}
              {text && <path d={`M${x} ${y + 1}v1.5`} strokeDasharray=".22 .3" />}
            </g>
          )
        })}
      </svg>
      {nodes.map(({ id, x, y, text }) => {
        const props = mark(id, active)
        return (
          <Fragment key={id}>
            <button
              {...props}
              style={{ ...props.style, left: x + 'em', top: y + 'em' }}
              aria-label={'Trace ' + id}
              aria-pressed={active === id}
              onFocus={() => trace(id)}
              onBlur={() => trace(null)}
              onClick={(event) => {
                event.stopPropagation()
                trace(id)
              }}
            >
              {id}
            </button>
            {text && (
              <span className="text-node" style={{ left: x + 'em', top: y + 3.35 + 'em' }} aria-hidden>
                “{text}”
              </span>
            )}
          </Fragment>
        )
      })}
    </div>
  )
}

function Harbor() {
  return (
    <>
      <i className="harbor-sun" />
      <svg className="harbor-coast" viewBox="0 0 200 240" preserveAspectRatio="xMidYMid slice">
        <path fill="var(--far)" d="M0 144V96L24 76 46 92 78 54 110 90 134 100 160 80 200 110V144Z" />
        <path
          fill="#fff"
          opacity=".16"
          d="M78 54 110 90 100 144H72L86 98ZM160 80 200 110V144H166L172 108ZM24 76 46 92 40 144H20L30 104Z"
        />
        <path fill="var(--near-hills)" d="M0 144V122L36 106 72 128 112 110 156 130 200 112V144Z" />
        <path fill="var(--sea)" d="M0 142H200V240H0Z" />
        <path
          className="glints loop"
          d="M108 152H150M116 163H142M102 174H156M116 186H146M106 198H152M118 210H140M110 222H150"
        />
      </svg>
      <svg className="harbor-boat loop" viewBox="0 0 64 32">
        <path fill="#fff" d="M1 19H63L56 31H9ZM9 11H52V18H9ZM16 4H34V10H16Z" />
        <path fill="var(--accent)" d="M3 22H61L59.500 24.500H4.500ZM40 3H46V10H40Z" />
        <path
          fill="var(--sea)"
          d="M13 13H17V16H13ZM21 13H25V16H21ZM29 13H33V16H29ZM37 13H41V16H37ZM45 13H49V16H45ZM19 6H31V8H19Z"
        />
      </svg>
    </>
  )
}

export default function Pixels() {
  const reduced = useMotionPreference()
  const still = useContext(AmbientPaused)
  const stage = useRef<HTMLDivElement>(null)
  const scene = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const [opened, setOpened] = useState(false)
  const [paused, setPaused] = useState(false)
  const [view, setView] = useState<number | null>(null)
  const [beat, setBeat] = useState(0)
  const [traced, setTraced] = useState<NodeId | null>(null)
  const [style, setStyle] = useState([0, 0, 0])
  const [run, setRun] = useState({ id: 0, property: -1 })
  const [cards, setCards] = useState([{ id: 0, direction: 0, color: 0 }])
  const [geometry, setGeometry] = useState<Geometry>()
  const tiltX = useSpring(0, { stiffness: 70, damping: 18 })
  const tiltY = useSpring(0, { stiffness: 70, damping: 18 })
  const sway = useMotionValue(-1)
  const rotateX = useTransform(() => tiltX.get() - sway.get() * 1.4)
  const rotateY = useTransform(() => tiltY.get() + sway.get() * 3.4)

  // Show the finished card first, as the static HTML does, then take it apart.
  const front = opened || (reduced && geometry) ? view : 3
  const active = traced ?? (reduced ? null : nodes[beat % nodes.length].id)
  const turned = style[2] === 1
  const painting = cards.length > 1
  const change = properties[run.property]

  useEffect(() => {
    let timer = 0
    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting)
        clearTimeout(timer)
        if (entry.intersectionRatio >= 0.5) timer = window.setTimeout(() => setOpened(true), 1000)
      },
      { threshold: [0, 0.5] },
    )
    observer.observe(stage.current!)
    return () => {
      clearTimeout(timer)
      observer.disconnect()
    }
  }, [])
  useEffect(() => {
    const el = scene.current!
    const update = () => setGeometry(measure(el, turned ? -7 : 0))
    const observer = new ResizeObserver(update)
    observer.observe(el)
    document.fonts.ready.then(update)
    return () => observer.disconnect()
  }, [cards, turned, front])
  // Chrome keeps text blurry inside a CSS transform animation, so this loop runs in JavaScript.
  useEffect(() => {
    if (!visible || paused || still || reduced) return
    const loop = animate(sway, sway.get() > 0 ? -1 : 1, {
      duration: 15,
      ease: 'easeInOut',
      repeat: Infinity,
      repeatType: 'mirror',
    })
    return () => loop.stop()
  }, [visible, paused, still, reduced, sway])
  useEffect(() => {
    if (!visible || paused || reduced || traced) return
    const timer = setInterval(() => setBeat((n) => n + 1), 2600)
    return () => clearInterval(timer)
  }, [visible, paused, reduced, traced])

  function edit(property: number, value: number) {
    if (style[property] === value) return
    // Open the stack again if the layer in front would not show this change.
    if (front !== null && front < Math.min(properties[property].from, 3)) show(null)
    const next = style.map((current, i) => (i === property ? value : current))
    const id = run.id + 1
    setStyle(next)
    setRun({ id, property })
    // Keep the old card underneath until its replacement has been painted.
    if (property < 2) {
      setCards((list) => [
        ...(reduced ? [] : list.slice(-1)),
        { id, direction: next[0], color: next[1] },
      ])
    }
  }
  function show(layer: number | null) {
    setOpened(true)
    setView(layer)
  }
  function trace(event: PointerEvent) {
    if (event.pointerType !== 'mouse') return
    const target = event.target as Element
    const node = target.closest<HTMLElement>('[data-node]')
    if (node) setTraced(node.dataset.node as NodeId)
    else if (!target.closest('.layer')) setTraced(null)
  }
  function lean(event: PointerEvent) {
    if (reduced || event.pointerType !== 'mouse') return
    const box = event.currentTarget.getBoundingClientRect()
    tiltX.set((0.5 - (event.clientY - box.top) / box.height) * 7)
    tiltY.set(((event.clientX - box.left) / box.width - 0.5) * 10)
  }

  const contents = [
    <Source key="source" active={active} />,
    <Tree key="tree" active={active} trace={setTraced} />,
    <Fragment key="layout">
      {geometry?.map(({ id, box }) => {
        const props = mark(id, active)
        return (
          <i
            key={id}
            {...props}
            style={{ ...props.style, left: box.x, top: box.y, width: box.w, height: box.h }}
          >
            <span>
              <b>{id}</b> {box.w}×{box.h}
            </span>
          </i>
        )
      })}
    </Fragment>,
    <div key="pixels" className="ferry-turn" data-turned={turned} style={paintShapes as CSSProperties}>
      {cards.map((card, i) => (
        <div
          key={card.id}
          className="ferry-frame"
          data-painting={i > 0}
          data-settled={!painting}
          onAnimationEnd={(event) => {
            if (event.target === event.currentTarget) setCards((list) => list.slice(-1))
          }}
        >
          <div
            className="ferry"
            data-color={card.color}
            data-column={card.direction === 1}
            {...mark('article', active)}
          >
            <div className="harbor" {...mark('img', active)}>
              <Harbor />
            </div>
            <div className="ferry-copy" {...mark('div', active)}>
              <b {...mark('h3', active)}>Last ferry</b>
              <span {...mark('p', active)}>Leaves at 18:40.</span>
              <i {...mark('button', active)}>Save a seat</i>
            </div>
          </div>
        </div>
      ))}
      {painting && <i key={run.id} className="paint-edge" />}
    </div>,
  ]

  return (
    <section id="pixels" className="section wrap" data-reveal>
      <div
        className="pixels-layout"
        data-paused={paused}
        onPointerOver={trace}
        onPointerMove={lean}
        onPointerLeave={() => {
          setTraced(null)
          tiltX.set(0)
          tiltY.set(0)
        }}
      >
        <div className="pixels-intro">
          <Heading index="04" label="Under the hood" title="Code to pixels" />
          <p className="muted" data-enter>
            Follow one card from its HTML to the finished pixels. Then edit its CSS to see which layers run
            again.
          </p>
        </div>
        <div className="pixels-rule" data-enter>
          <p>
            <b>.card</b> {'{'}
          </p>
          {properties.map(({ name, values }, property) => (
            <div key={name} role="group" aria-label={name}>
              <span>{name}:</span>
              <div>
                {values.map((value, i) => (
                  <button
                    key={value}
                    aria-pressed={style[property] === i}
                    aria-label={property === 1 ? colors[i].name : undefined}
                    onClick={() => edit(property, i)}
                  >
                    {property === 1 ? <i style={{ background: value }} /> : value}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <p>{'}'}</p>
          <p role="status">{change ? change.result : 'Change a value to see which layers run again.'}</p>
        </div>
        <div
          className="pixels-stage"
          ref={stage}
          role="group"
          aria-label="A ferry booking card shown as four stacked layers"
          data-view={front ?? undefined}
          data-held={!!traced}
          data-run={change?.from}
          data-enter
        >
          <motion.div className="pixels-space" style={{ rotateX, rotateY }}>
            <div className="pixels-space pixels-scene" ref={scene}>
              <i className="pixels-floor" />
              {contents.map((content, i) => {
                const depth = front === null ? 0 : i - front
                const place = depth > 0 ? 'above' : depth < 0 ? 'below' : 'front'
                return (
                  <div
                    key={i}
                    className={'layer layer-' + i}
                    style={{ '--level': i - 1.5, '--n': i, '--depth': depth } as CSSProperties}
                    data-place={front === null ? undefined : place}
                    aria-hidden={i > 1}
                    onClick={() => show(front === i ? null : i)}
                  >
                    {content}
                    {i >= change?.from && <i key={'run' + run.id} className="layer-run" />}
                    <span className="layer-name" aria-hidden>
                      <b>{i + 1}</b> {layers[i]}
                      {i >= change?.from && <em>ran again</em>}
                    </span>
                  </div>
                )
              })}
              <div className="beams" aria-hidden>
                {geometry?.flatMap(({ id, beams }) =>
                  beams.map((beam, i) => (
                    <i
                      key={id + i}
                      className="beam"
                      data-on={active === id}
                      style={{ ...beam, '--n': i, '--tone': tones[id] } as CSSProperties}
                    >
                      <b className="loop" />
                    </i>
                  )),
                )}
              </div>
            </div>
          </motion.div>
        </div>
        <div className="pixels-views">
          <div role="group" aria-label="Layer view">
            {views.map(({ label, layer }) => (
              <button key={label} aria-pressed={front === layer} onClick={() => show(layer)}>
                {label}
              </button>
            ))}
          </div>
          {!reduced && (
            <button
              aria-label={paused ? 'Play layer animation' : 'Pause layer animation'}
              onClick={() => setPaused(!paused)}
            >
              {paused ? <Play size={15} /> : <Pause size={15} />}
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
