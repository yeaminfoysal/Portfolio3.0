'use client'

import { memo, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Activity, Check, Eraser, Pause, Play, Radio, RotateCcw, Route, Shuffle } from 'lucide-react'
import { useMotionPreference } from './ambient'
import { Heading } from './sections'
import { columns, goal, initialWalls, newMaze, rows, search, start, type Algorithm } from './pathfinding'

const methods = [
  { id: 'astar', title: 'A* search', text: 'Estimates the distance left to B.', icon: Route },
  { id: 'bfs', title: 'Breadth-first search', text: 'Expands out from A in layers.', icon: Radio },
] as const
const cells = Array.from({ length: columns * rows }, (_, i) => i)
const stepMs = 43
const x = (i: number) => i % columns
const y = (i: number) => Math.floor(i / columns)

// Keep keyboard focus and pointer targets independent of the playback clock.
const MapCells = memo(function MapCells({
  walls,
  paint,
}: {
  walls: Set<number>
  paint: (cell: number, solid: boolean) => void
}) {
  const [focus, setFocus] = useState(0)
  const brush = useRef<boolean | null>(null)
  return (
    <div
      className="maze-cells"
      role="group"
      aria-label="Maze editor"
      aria-describedby="maze-help"
      onPointerLeave={() => (brush.current = null)}
    >
      {cells.map((i) => {
        const endpoint = i === start ? 'A' : i === goal ? 'B' : null
        const solid = walls.has(i)
        return (
          <button
            key={i}
            className={endpoint ? 'maze-node node-' + endpoint : solid ? 'maze-wall' : undefined}
            aria-label={
              endpoint
                ? i === start ? 'Start A' : 'Goal B'
                : `Wall at row ${y(i) + 1}, column ${x(i) + 1}`
            }
            aria-disabled={!!endpoint}
            aria-pressed={endpoint ? undefined : solid}
            tabIndex={focus === i ? 0 : -1}
            onFocus={() => setFocus(i)}
            onKeyDown={(event) => {
              const moves: Record<string, number> = {
                ArrowRight: x(i) < columns - 1 ? 1 : 0,
                ArrowLeft: x(i) > 0 ? -1 : 0,
                ArrowUp: -columns,
                ArrowDown: columns,
              }
              const move = moves[event.key]
              if (move === undefined) return
              event.preventDefault()
              const next = event.currentTarget.parentElement?.children[i + move]
              if (next instanceof HTMLButtonElement) next.focus()
            }}
            onPointerDown={(event) => {
              brush.current = null
              if (endpoint || event.pointerType !== 'mouse' || event.button !== 0) return
              brush.current = !solid
              paint(i, !solid)
            }}
            onPointerEnter={(event) => {
              if (event.buttons === 1 && brush.current !== null) paint(i, brush.current)
            }}
            onClick={(event) => {
              // Touch taps and keyboard activation arrive here without a brush stroke.
              if (!event.detail || brush.current === null) paint(i, !solid)
              brush.current = null
            }}
          >
            {endpoint && <span className="loop">{endpoint}</span>}
          </button>
        )
      })}
    </div>
  )
})

// Round each corner without changing which cells the route passes through.
function routeLine(path: number[]) {
  const point = (i: number) => `${x(i) + 0.5} ${y(i) + 0.5}`
  if (!path.length) return ''
  let line = 'M' + point(start)
  for (let i = 1; i < path.length - 1; i++) {
    const cell = path[i]
    if (cell - path[i - 1] === path[i + 1] - cell) continue
    const bend = (neighbor: number) => {
      const dx = (x(neighbor) - x(cell)) * 0.36
      const dy = (y(neighbor) - y(cell)) * 0.36
      return `${x(cell) + 0.5 + dx} ${y(cell) + 0.5 + dy}`
    }
    line += 'L' + bend(path[i - 1]) + 'Q' + point(cell) + ' ' + bend(path[i + 1])
  }
  return line + 'L' + point(goal)
}

export default function Pathfinder() {
  const reduced = useMotionPreference()
  const panel = useRef<HTMLDivElement>(null)
  const [method, setMethod] = useState<Algorithm>('astar')
  const [walls, setWalls] = useState(initialWalls)
  const [paused, setPaused] = useState(false)
  const [visible, setVisible] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const result = useMemo(() => {
    const { visited, path } = search(walls, method)
    const tiles = visited.map((cell, i) => (
      <rect
        key={cell}
        x={x(cell) + 0.065}
        y={y(cell) + 0.065}
        width=".87"
        height=".87"
        rx=".15"
        fill={`hsl(${223 + Math.round(34 * i / visited.length)} 86% ${39 + Math.round(9 * Math.cos(i / 11))}%)`}
      />
    ))
    const scan = Math.min(3200, visited.length * 18)
    const steps = Math.max(0, path.length - 1)
    return { tiles, line: routeLine(path), scan, steps, duration: scan + steps * stepMs }
  }, [method, walls])

  const time = reduced ? result.duration : elapsed
  const done = time >= result.duration
  const count = Math.floor(Math.min(1, time / result.scan) * result.tiles.length)
  const distance = Math.min(result.steps, Math.max(0, (time - result.scan) / stepMs))
  const progress = paused ? 'Paused' : distance > 0 ? 'Tracing' : 'Searching'
  const status = done ? (result.steps ? 'Route found' : 'No route') : progress

  useEffect(() => {
    let inView = false
    const sync = () => setVisible(inView && !document.hidden)
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.intersectionRatio >= 0.2
        sync()
      },
      { threshold: 0.2 },
    )
    observer.observe(panel.current!)
    document.addEventListener('visibilitychange', sync)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])
  useEffect(() => {
    if (!visible || done || paused) return
    let last = performance.now()
    const timer = window.setInterval(() => {
      const now = performance.now()
      const delta = now - last
      last = now
      setElapsed((value) => value + delta)
    }, 32)
    return () => clearInterval(timer)
  }, [visible, done, paused])

  const restart = useCallback(() => {
    setElapsed(0)
    setPaused(false)
  }, [])
  const paint = useCallback(
    (cell: number, solid: boolean) => {
      if (cell === start || cell === goal) return
      setWalls((previous) => {
        const next = new Set(previous)
        if (solid) next.add(cell)
        else next.delete(cell)
        return next
      })
      restart()
    },
    [restart],
  )
  function replaceWalls(next: Set<number>) {
    setWalls(next)
    restart()
  }
  const PlaybackIcon = done ? RotateCcw : paused ? Play : Pause
  return (
    <section id="pathfinder" className="section wrap" data-reveal>
      <div className="maze-intro">
        <Heading index="04" label="Algorithms" title="Pathfinder" />
        <p className="muted" data-enter>
          Draw walls to change the route. Compare how two algorithms find the shortest path from A to B.
        </p>
        <div className="maze-methods" role="group" aria-label="Search algorithm" data-enter>
          {methods.map(({ id, title, text, icon: Icon }) => (
            <button
              key={id}
              aria-pressed={method === id}
              onClick={() => {
                setMethod(id)
                restart()
              }}
            >
              <Icon size={22} aria-hidden />
              <span>
                {title}
                <small>{text}</small>
              </span>
              {method === id && <Check size={17} aria-hidden />}
            </button>
          ))}
        </div>
      </div>
      <div className="maze-panel" ref={panel} data-enter data-paused={paused}>
        <div className="maze-stats">
          <span role="status">
            <Activity size={17} aria-hidden />
            {status}
            {done && <span className="sr-only">. {count} cells visited. {result.steps} steps.</span>}
          </span>
          <span><b>{count}</b> visited</span>
          <span><b>{distance > 0 ? Math.floor(distance) : '–'}</b> steps</span>
        </div>
        <div className="maze-board" style={{ '--cols': columns, aspectRatio: columns / rows } as CSSProperties}>
          <MapCells walls={walls} paint={paint} />
          <svg viewBox={`0 0 ${columns} ${rows}`} aria-hidden>
            <defs>
              <linearGradient id="maze-light" x1="0" x2="1" y1="0" y2="0">
                <stop stopColor="#7edcff" />
                <stop offset=".5" stopColor="#f3e7ff" />
                <stop offset="1" stopColor="#55ffcf" />
              </linearGradient>
            </defs>
            <g className="maze-visited">{result.tiles.slice(0, count)}</g>
            {distance > 0 && (
              <g fill="none" strokeLinecap="round" stroke="url(#maze-light)">
                <g strokeDasharray={`${distance} ${result.steps}`}>
                  <path className="maze-glow" d={result.line} pathLength={result.steps} />
                  <path className="maze-path" d={result.line} pathLength={result.steps} />
                </g>
                {done && (
                  <path className="maze-pulse loop" d={result.line} pathLength="100" strokeDasharray="4 96" />
                )}
              </g>
            )}
          </svg>
        </div>
        <p className="sr-only" id="maze-help">
          Use the arrow keys to move. Press Space to add or remove a wall.
        </p>
        <div className="maze-actions">
          <button onClick={() => replaceWalls(newMaze())}>
            <Shuffle /> New maze
          </button>
          <button disabled={!walls.size} onClick={() => replaceWalls(new Set())}>
            <Eraser /> Clear
          </button>
          {!reduced && (
            <button className="maze-run" onClick={() => done ? restart() : setPaused(!paused)}>
              <PlaybackIcon />
              {done ? 'Replay' : paused ? 'Resume' : 'Pause'}
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
