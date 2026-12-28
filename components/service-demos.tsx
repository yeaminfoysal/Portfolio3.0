'use client'

import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from 'react'
import { clamp, useSpring, type MotionValue } from 'framer-motion'
import { Menu, Plus } from 'lucide-react'
import { ease, easings, toCss, type Curve } from './easing'
import { breakpoints, deviceAt, devices, layoutPage, narrowest, widest, type Box } from './miniature'

// One design that all three demos share. The visitor and the YF cursor both change it.
export type Design = {
  radius: MotionValue<number>
  hue: MotionValue<number>
  room: MotionValue<number> // How wide the page is, from 0 on a phone to 1 at full width.
  curve: MotionValue<Curve>
  clock: MotionValue<number> // Where the moving card is in its run, from 0 to 1.
}
export type Demo = {
  design: Design
  reduced: boolean
  take: () => void // The visitor has changed something, so the YF cursor steps aside.
  replay: () => void
}

export const roundest = 48
const shows = [
  { kind: 'moon', name: 'Full moon', time: '19:20' },
  { kind: 'saturn', name: 'Saturn', time: '21:05' },
  { kind: 'meteors', name: 'Meteors', time: '23:40' },
]
type Show = (typeof shows)[number]
const saturn = shows[1]
const frames = Array.from({ length: 13 }, (_, i) => i / 12)
const vars = (values: Record<string, string | number>) => values as CSSProperties

// Render again when the value has changed, or when what is read from it has.
function useLive<T>(value: MotionValue<T>, pick = (current: T) => current) {
  const read = () => pick(value.get())
  return useSyncExternalStore((update) => value.on('change', update), read, read)
}

// A white dot that can be dragged, or moved with the arrow keys.
function Grip({
  className,
  style,
  label,
  text,
  range: [min, now, max],
  drag,
  step,
}: {
  className: string
  style?: CSSProperties
  label: string
  text: string
  range: [min: number, now: number, max: number]
  drag: (x: number, y: number) => void
  step: (right: number, up: number) => void
}) {
  const held = useRef<{ x: number; y: number }>(null)
  function grab(event: PointerEvent<HTMLElement>) {
    if (event.button !== 0) return
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect()
    held.current = { x: event.clientX - left - width / 2, y: event.clientY - top - height / 2 }
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  function press(event: KeyboardEvent) {
    const steps: Record<string, [number, number]> = {
      ArrowRight: [1, 0],
      ArrowLeft: [-1, 0],
      ArrowUp: [0, 1],
      ArrowDown: [0, -1],
      Home: [-Infinity, 0],
      End: [Infinity, 0],
    }
    const move = steps[event.key]
    if (!move) return
    event.preventDefault()
    const size = event.shiftKey ? 5 : 1
    step(move[0] * size, move[1] * size)
  }
  return (
    <span
      className={'grip ' + className}
      style={style}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={min}
      aria-valuenow={now}
      aria-valuemax={max}
      aria-valuetext={text}
      onPointerDown={grab}
      onPointerMove={(event) => {
        if (held.current) drag(event.clientX - held.current.x, event.clientY - held.current.y)
      }}
      onLostPointerCapture={() => (held.current = null)}
      onKeyDown={press}
    >
      <i className="loop" />
    </span>
  )
}

function Night({ kind }: { kind: string }) {
  const id = useId()
  return (
    <svg className="night" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id={id + 'dusk'} x2="0" y2="1">
          <stop className="night-high" />
          <stop className="night-low" offset="1" />
        </linearGradient>
        <radialGradient id={id + 'globe'} cx=".33" cy=".27" r=".82">
          <stop className="globe-light" />
          <stop className="globe-tone" offset=".42" />
          <stop className="globe-shade" offset="1" />
        </radialGradient>
        <linearGradient id={id + 'streak'} x1="1" x2="0" y2="1">
          <stop stopColor="#fff" stopOpacity="0" />
          <stop stopColor="#fff" offset="1" />
        </linearGradient>
      </defs>
      <path fill={`url(#${id}dusk)`} d="M-160-100h480v300h-480z" />
      <path
        className="night-stars"
        d="M14 16h.01M37 42h.01M52 12h.01M24 71h.01M9 52h.01M104 9h.01M131 24h.01M149 11h.01M146 47h.01M122 88h.01M61 92h.01M88 84h.01"
      />
      {kind === 'saturn' && (
        <g transform="rotate(-17 80 50)">
          <path className="ring" d="M27 50a53 13.500 0 0 1 106 0" />
          <circle cx="80" cy="50" r="28" fill={`url(#${id}globe)`} />
          <path className="ring" d="M27 50a53 13.500 0 0 0 106 0" />
        </g>
      )}
      {kind === 'moon' && (
        <>
          <circle className="glow" cx="80" cy="53" r="44" />
          <circle cx="80" cy="53" r="32" fill={`url(#${id}globe)`} />
          <path className="craters" d="M68 41h.01M91 36h.01M95 58h.01M74 62h.01" />
          <path className="hill far" d="M-160 74C-60 66 10 60 44 72S122 86 170 66 280 70 320 74V200H-160z" />
          <path className="hill" d="M-160 90C-40 82 40 78 86 88S150 90 190 80 290 88 320 90V200H-160z" />
        </>
      )}
      {kind === 'meteors' && (
        <>
          <g stroke={`url(#${id}streak)`} strokeLinecap="round">
            <path d="M118 8 62 58" strokeWidth="2.600" />
            <path d="M60 4 30 31" strokeWidth="1.700" />
            <path d="M154 34 122 63" strokeWidth="1.900" />
            <path d="M94 2 80 15M42 46 26 60" strokeWidth="1.100" />
          </g>
          <path className="hill" d="M-160 92C-40 88 30 72 74 84S140 94 200 78 290 88 320 90V200H-160z" />
        </>
      )}
    </svg>
  )
}

const pictures = Object.fromEntries(shows.map(({ kind }) => [kind, <Night key={kind} kind={kind} />]))

function ShowText({ show: { name, time } }: { show: Show }) {
  return (
    <>
      <span>
        <b>{name}</b> {time}
      </span>
      <i>
        <Plus strokeWidth={2.4} />
      </i>
    </>
  )
}

function ShowCard({ show }: { show: Show }) {
  return (
    <div className="show">
      <div className="show-art">{pictures[show.kind]}</div>
      <div className="show-text">
        <ShowText show={show} />
      </div>
    </div>
  )
}

export function Draw({ design: { radius, hue }, take }: Demo) {
  const card = useRef<HTMLDivElement>(null)
  const corner = useLive(radius, Math.round)
  const color = useLive(hue, Math.round)
  function round(next: number) {
    radius.set(clamp(0, roundest, next))
    take()
  }
  return (
    <div className="draw" data-demo>
      <div className="draw-card" ref={card}>
        <span className="draw-name" aria-hidden>
          Show card
        </span>
        <div aria-hidden>
          <ShowCard show={saturn} />
        </div>
        <i className="draw-outline" />
        <i className="draw-arc" />
        <i className="draw-arc inner" />
        <Grip
          className="draw-corner"
          label="Corner radius"
          text={corner + ' pixels'}
          range={[0, corner, roundest]}
          drag={(x, y) => {
            const { right, top, width } = card.current!.getBoundingClientRect()
            round((((right - x + y - top) / 2) * 232) / width)
          }}
          step={(right, up) => round(corner + right + up)}
        />
        <span className="draw-size" aria-hidden>
          232 × 208
        </span>
      </div>
      <div className="draw-bar">
        <span aria-hidden>
          Corner <b>{corner}</b>
        </span>
        <label>
          Color
          <input
            type="range"
            min="0"
            max="360"
            value={color}
            aria-valuetext={color + ' degrees on the color wheel'}
            onChange={(event) => {
              hue.set(+event.target.value)
              take()
            }}
          />
        </label>
      </div>
    </div>
  )
}

const place = ({ x, y, w, h }: Box) => ({
  left: x / 16 + 'em',
  top: y / 16 + 'em',
  width: w / 16 + 'em',
  height: h / 16 + 'em',
})

export function Build({ design: { room }, reduced, take }: Demo) {
  const page = useRef<HTMLDivElement>(null)
  const [limit, setLimit] = useState(widest)
  const width = narrowest + (limit - narrowest) * useLive(room)
  const device = deviceAt(width)
  const spring = useSpring(device, { stiffness: 190, damping: 23 })
  const { headline, boxes } = layoutPage(width, useLive(spring))
  const [copy, art, banner, ...cards] = boxes.map(place)

  useEffect(() => {
    const board = page.current!.parentElement!
    const observer = new ResizeObserver(() => {
      const scale = parseFloat(getComputedStyle(page.current!).fontSize) / 16
      setLimit(Math.min(widest, board.clientWidth / scale))
    })
    observer.observe(board)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    if (reduced) spring.jump(device)
    else spring.set(device)
  }, [spring, device, reduced])

  function resize(next: number) {
    room.set(clamp(0, 1, (next - narrowest) / (limit - narrowest)))
    take()
  }
  return (
    <div className="build" data-demo>
      <p className="build-width" aria-hidden>
        <b>{Math.round(width)}</b>
        {devices[device]}
      </p>
      <div className="build-window" ref={page} style={{ width: width / 16 + 'em' }}>
        <div className="build-bar" aria-hidden>
          <i />
          <i />
          <i />
          <span>perigee.example</span>
        </div>
        <div className="mini" data-device={device} aria-hidden>
          <div className="mini-nav">
            <b>
              <i /> Perigee
            </b>
            <span>Tonight</span>
            <span>Tours</span>
            <span>Visit</span>
            <em>Tickets</em>
            <Menu />
          </div>
          <div className="mini-copy" style={copy}>
            <b style={{ fontSize: headline / 16 + 'em' }}>Look up tonight.</b>
            <p>The dome opens at 19:00.</p>
            <em>Get tickets</em>
          </div>
          <div className="mini-art" style={art}>
            <Trails />
          </div>
          <div className="mini-banner" style={banner}>
            <b>Clear skies until Friday.</b>
          </div>
          {shows.map((show, i) => (
            <div key={show.name} className="show" style={cards[i * 3]}>
              <div className="show-art" style={cards[i * 3 + 1]}>
                {pictures[show.kind]}
              </div>
              <div className="show-text" style={cards[i * 3 + 2]}>
                <ShowText show={show} />
              </div>
            </div>
          ))}
        </div>
        <Grip
          className="build-edge"
          label="Page width"
          text={`${Math.round(width)} pixels, ${devices[device].toLowerCase()}`}
          range={[narrowest, Math.round(width), Math.round(limit)]}
          drag={(x) => {
            const box = page.current!.getBoundingClientRect()
            resize(((x - box.left) / box.width) * width)
          }}
          step={(right, up) => resize(width + (right + up) * 20)}
        />
      </div>
      <div className="build-ruler" aria-hidden>
        {devices.map((name, i) => (
          <span
            key={name}
            data-on={i === device}
            style={{
              left: (breakpoints[i - 1] ?? 0) / 16 + 'em',
              width: ((breakpoints[i] ?? limit) - (breakpoints[i - 1] ?? 0)) / 16 + 'em',
            }}
          >
            <b>{name}</b>
          </span>
        ))}
      </div>
    </div>
  )
}

// Stars leave these arcs on a photograph when the shutter stays open for hours.
const trails = Array.from({ length: 17 }, (_, i) => {
  const long = 9 + ((i * 37) % 19)
  const short = 4 + ((i * 23) % 11)
  return { r: 13 + i * 12.5, dash: `${long} ${15 + ((i * 13) % 17)} ${short} ${100 - long - short - 40}` }
})
function Trails() {
  return (
    <>
      <svg className="trails loop" viewBox="-220 -220 440 440" fill="none" aria-hidden>
        {trails.map(({ r, dash }, i) => (
          <circle
            key={r}
            r={r}
            pathLength="100"
            strokeDasharray={dash}
            transform={`rotate(${i * 67})`}
            style={vars({ '--i': i % 4 })}
          />
        ))}
      </svg>
      <svg className="dome" viewBox="0 0 400 130" preserveAspectRatio="xMidYMax slice" aria-hidden>
        <path className="hill far" d="M-400 84C-200 70-60 60 70 84S300 104 430 74 700 80 800 84V300H-400z" />
        <path className="hill" d="M-400 108C-160 98 20 92 150 104S330 112 480 98 700 104 800 108V300H-400z" />
        <path className="dome-roof" d="M168 62a36 36 0 0 1 72 0z" />
        <path className="dome-slit" d="M209 27.500 218 30.500 211 62H201z" />
        <path className="dome-wall" d="M164 62H244V68H240V106H168V68H164z" />
        <path className="dome-light" d="M180 78H188V88H180zM199 78H209V106H199zM220 78H228V88H220z" />
      </svg>
    </>
  )
}

const plot = { width: 200, height: 216, left: 24, bottom: 166, across: 152, up: 106 }
const plotX = (x: number) => plot.left + x * plot.across
const plotY = (y: number) => plot.bottom - y * plot.up

export function Move({ design: { curve, clock }, take, replay }: Demo) {
  const board = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const now = useLive(curve)
  const [x1, y1, x2, y2] = now
  const spots = frames.map((time) => +ease(now, time).toFixed(4))

  // The moving card, its dot on the curve and the light it leaves behind skip React.
  useEffect(() => {
    const moving = stage.current!.querySelectorAll<HTMLElement>('.move-card, .move-light')
    const ghosts = stage.current!.querySelectorAll<HTMLElement>('.move-ghost')
    const dot = board.current!.querySelector<SVGElement>('.plot-dot')!
    function show() {
      const time = clock.get()
      const spot = ease(curve.get(), time)
      moving.forEach((el) => el.style.setProperty('--p', spot.toFixed(4)))
      dot.setAttribute('transform', `translate(${plotX(time)} ${plotY(spot)})`)
      ghosts.forEach((ghost, i) => {
        const since = time - frames[i]
        ghost.style.setProperty('--heat', since < 0 || time === 1 ? '0' : Math.max(0, 1 - since * 4).toFixed(2))
      })
    }
    show()
    const stops = [clock.on('change', show), curve.on('change', show)]
    return () => stops.forEach((stop) => stop())
  }, [clock, curve])

  function bend(next: Curve) {
    curve.set(next)
    take()
    replay()
  }
  const handles = [0, 2].map((from) => {
    const [x, y] = [now[from], now[from + 1]]
    const move = (nextX: number, nextY: number) => {
      const next = [...now] as Curve
      next[from] = clamp(0, 1, nextX)
      next[from + 1] = clamp(-0.4, 1.5, nextY)
      bend(next)
    }
    return (
      <Grip
        key={from}
        className="plot-grip"
        style={{ left: (plotX(x) / plot.width) * 100 + '%', top: (plotY(y) / plot.height) * 100 + '%' }}
        label={from ? 'How the card arrives' : 'How the card leaves'}
        text={`${x.toFixed(2)} across, ${y.toFixed(2)} up`}
        range={[-40, Math.round(y * 100), 150]}
        drag={(clientX, clientY) => {
          const box = board.current!.getBoundingClientRect()
          move(
            (((clientX - box.left) / box.width) * plot.width - plot.left) / plot.across,
            (plot.bottom - ((clientY - box.top) / box.height) * plot.height) / plot.up,
          )
        }}
        step={(right, up) => move(x + right * 0.02, y + up * 0.02)}
      />
    )
  })
  return (
    <>
      <div className="plot-presets" role="group" aria-label="Easing">
        {easings.map((easing) => (
          <button
            key={easing.name}
            aria-pressed={easing.curve.every((n, i) => n === now[i])}
            onClick={() => bend(easing.curve)}
          >
            {easing.name}
          </button>
        ))}
      </div>
      <code className="plot-code">{toCss(now)}</code>
      <div className="plot" ref={board}>
        <svg viewBox={`0 0 ${plot.width} ${plot.height}`} fill="none" aria-hidden>
          <path className="plot-grid" d={`M24 ${plotY(1)}H176M24 ${plotY(0)}H176M24 10V206M176 10V206`} />
          <path className="plot-arm" d={`M${plotX(0)} ${plotY(0)}L${plotX(x1)} ${plotY(y1)}`} />
          <path className="plot-arm" d={`M${plotX(1)} ${plotY(1)}L${plotX(x2)} ${plotY(y2)}`} />
          <path
            className="plot-curve"
            d={`M${plotX(0)} ${plotY(0)}C${plotX(x1)} ${plotY(y1)} ${plotX(x2)} ${plotY(y2)} ${plotX(1)} ${plotY(1)}`}
          />
          <circle className="plot-dot" r="5" transform={`translate(${plotX(1)} ${plotY(1)})`} />
        </svg>
        {handles}
      </div>
      <div className="move" ref={stage} data-demo aria-hidden>
        <div className="move-space">
          {spots.map((spot, i) => (
            <i key={i} className="move-ghost" style={vars({ '--p': spot })} />
          ))}
        </div>
        <div className="move-space">
          <div className="move-card" style={vars({ '--p': 1 })}>
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <i key={i} style={vars({ '--i': i })} />
            ))}
            <ShowCard show={saturn} />
          </div>
        </div>
        <div className="move-ticks">
          {spots.map((spot, i) => (
            <i key={i} style={vars({ '--p': spot })} />
          ))}
          <i className="move-light" style={vars({ '--p': 1 })} />
        </div>
      </div>
    </>
  )
}
