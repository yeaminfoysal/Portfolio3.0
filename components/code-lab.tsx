'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Check, Copy, FileCode2, Pause, Play, RotateCcw, Waves, Dna, Flower2 } from 'lucide-react'
import { sketches } from '@/sketches'
import { Heading } from './sections'

const icons = [Waves, Dna, Flower2]
const reducedMotion = '(prefers-reduced-motion: reduce)'
function watchMotion(update: () => void) {
  const query = window.matchMedia(reducedMotion)
  query.addEventListener('change', update)
  return () => query.removeEventListener('change', update)
}
const tokens =
  /(\b(?:const|function|return)\b|\b(?:Math|PI|sin|cos|wave|helix|bloom)\b|\b\d+(?:\.\d+)?\b)/g

function Source({ code, id }: { code: string; id: string }) {
  const text = useRef<HTMLElement>(null)
  const [state, setState] = useState<'Copy' | 'Copied' | 'Selected'>('Copy')
  useEffect(() => {
    if (state === 'Copy') return
    const timer = setTimeout(() => setState('Copy'), 1800)
    return () => clearTimeout(timer)
  }, [state])

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setState('Copied')
    } catch {
      if (!text.current) return
      const range = document.createRange()
      range.selectNodeContents(text.current)
      const selection = window.getSelection()
      selection?.removeAllRanges()
      selection?.addRange(range)
      setState('Selected')
    }
  }

  return (
    <div className="source">
      <div className="pane-title">
        <span>
          <FileCode2 size={17} />
          {id}.js
        </span>
        <button onClick={copy} aria-label="Copy JavaScript function" aria-live="polite">
          {state === 'Copied' ? <Check size={15} /> : <Copy size={15} />} {state}
        </button>
      </div>
      <pre tabIndex={0} aria-label="Drawing function">
        <code ref={text}>
          {code.split('\n').map((line, row) => (
            <span key={row} className="code-line" style={{ animationDelay: row * 42 + 'ms' }}>
              {line.split(tokens).map((token, i) => {
                if (i % 2 === 0) return token
                const kind = /^\d/.test(token)
                  ? 'num'
                  : /^(const|function|return)$/.test(token)
                    ? 'kw'
                    : 'fn'
                return (
                  <span key={i} className={kind}>
                    {token}
                  </span>
                )
              })}
              {'\n'}
            </span>
          ))}
        </code>
      </pre>
      <p className="source-key">
        <b>u</b> Position <b>v</b> Layer <b>t</b> Time <b>k</b> Frequency
      </p>
    </div>
  )
}

type Drawing = { index: number; frequency: number; playing: boolean }

function Preview({ index, frequency, playing }: Drawing) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const time = useRef(0)
  const k = useRef(frequency)
  const redraw = useRef<(() => void) | null>(null)
  useEffect(() => {
    k.current = frequency
    redraw.current?.()
  }, [frequency])
  useEffect(() => {
    const el = canvas.current!
    const ctx = el.getContext('2d')
    if (!ctx) return
    let frame = 0,
      last = 0,
      visible = false
    let gradient: CanvasGradient
    const { id, point } = sketches[index]

    function draw() {
      if (!ctx) return
      const w = el.width,
        h = el.height
      const sx = id === 'bloom' ? Math.min(w, h) * 0.455 : w * 0.5
      const sy = id === 'bloom' ? sx : h * 0.49
      const layers = w < 850 ? 42 : 66
      const samples = id === 'bloom' ? 256 : 176
      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'
      ctx.lineWidth = Math.max(1, w / 880)
      ctx.strokeStyle = gradient
      for (let i = 0; i < layers; i++) {
        const v = i / (layers - 1)
        ctx.globalAlpha = 0.3 + 0.42 * (0.5 + 0.5 * Math.cos(v * 9 - time.current))
        ctx.beginPath()
        for (let j = 0; j <= samples; j++) {
          const [x, y] = point(j / samples, v, time.current, k.current)
          ctx.lineTo(w / 2 + x * sx, h / 2 + y * sy)
        }
        ctx.stroke()
      }
    }

    function resize() {
      if (!ctx) return
      const ratio = Math.min(window.devicePixelRatio, 1.7)
      el.width = Math.max(1, Math.round(el.clientWidth * ratio))
      el.height = Math.max(1, Math.round(el.clientHeight * ratio))
      gradient = ctx.createLinearGradient(0, el.height, el.width, 0)
      ;['#213dff', '#547dff', '#47dfff', '#5884ff', '#c57bff'].forEach((color, i) =>
        gradient.addColorStop(i / 4, color),
      )
      if (visible) draw()
    }

    function loop(now: number) {
      if (now - last >= 32) {
        time.current += Math.min(now - last, 70) * 0.00078
        last = now
        draw()
      }
      frame = requestAnimationFrame(loop)
    }

    function sync() {
      cancelAnimationFrame(frame)
      if (!visible || document.hidden) return
      draw()
      if (playing) {
        last = performance.now()
        frame = requestAnimationFrame(loop)
      }
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        sync()
      },
      { rootMargin: '60px' },
    )
    const ro = new ResizeObserver(resize)
    resize()
    redraw.current = draw
    io.observe(el)
    ro.observe(el)
    document.addEventListener('visibilitychange', sync)
    return () => {
      redraw.current = null
      io.disconnect()
      ro.disconnect()
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [index, playing])

  return <canvas ref={canvas} className="sketch" role="img" aria-label={sketches[index].description} />
}

export default function CodeLab({ sources }: { sources: string[] }) {
  const [index, setIndex] = useState(0)
  const [frequency, setFrequency] = useState(3)
  const [paused, setPaused] = useState(false)
  // Match the exported HTML during hydration, then follow the device preference.
  const reduced = useSyncExternalStore(
    watchMotion,
    () => window.matchMedia(reducedMotion).matches,
    () => true,
  )
  const code = sources[index].replace('k = 3', 'k = ' + frequency)

  return (
    <section id="lab" className="section wrap" data-reveal>
      <div className="lab-heading">
        <Heading index="02" label="Creative coding" title="Code Lab" />
        <p data-enter className="muted">
          A few lines of JavaScript draw each of these shapes. Change the frequency to see how the curves
          respond.
        </p>
      </div>
      <div className="lab-frame" data-enter>
        <div className="lab-tabs" role="group" aria-label="Choose a sketch">
          {sketches.map(({ name }, i) => {
            const Icon = icons[i]
            return (
              <button key={name} aria-pressed={index === i} onClick={() => setIndex(i)}>
                <Icon size={17} />
                {name}
              </button>
            )
          })}
        </div>
        <div className="panes">
          <Source key={index} code={code} id={sketches[index].id} />
          <div className="preview">
            <div className="pane-title">
              <span>
                <i className={paused || reduced ? 'live-light' : 'live-light loop'} />
                {paused || reduced ? 'Preview' : 'Live preview'}
              </span>
              {!reduced && (
                <button
                  onClick={() => setPaused(!paused)}
                  aria-label={paused ? 'Play sketch' : 'Pause sketch'}
                >
                  {paused ? <Play size={15} /> : <Pause size={15} />}
                </button>
              )}
            </div>
            <div className="drawing" key={index}>
              <Preview index={index} frequency={frequency} playing={!paused && !reduced} />
            </div>
            <div className="parameters">
              <label htmlFor="frequency">Frequency</label>
              <input
                id="frequency"
                type="range"
                min={1}
                max={8}
                step={1}
                value={frequency}
                onChange={(e) => setFrequency(e.currentTarget.valueAsNumber)}
              />
              <output htmlFor="frequency">{frequency}</output>
              <button
                aria-label="Reset frequency"
                disabled={frequency === 3}
                onClick={() => setFrequency(3)}
              >
                <RotateCcw size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
