'use client'

import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { knotCamera, type Aim, type Finish } from './knot'
import { createKnotScene } from './knot-scene'
// import { createEmblem, type Aim as EmblemAim } from './emblem'

interface Props {
  paused: boolean
  finish: Finish
  onReady: (value: boolean) => void
  onFail: (value: boolean) => void
}

class Boundary extends Component<{ children: ReactNode; onFail: Props['onFail'] }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onFail(true)
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

function Knot({
  paused,
  finish,
  aim,
  onReady,
}: Pick<Props, 'paused' | 'finish' | 'onReady'> & { aim: React.RefObject<Aim> }) {
  const knot = useMemo(() => createKnotScene(), [])
  const invalidate = useThree((state) => state.invalidate)
  const started = useRef(false)
  useEffect(() => knot.dispose, [knot])
  useEffect(() => invalidate(), [invalidate, finish, paused])
  useFrame((_, delta) => {
    const dt = started.current ? Math.min(delta, 0.05) : 0
    const moving = knot.update(aim.current, dt, paused, finish)
    if (paused && moving) invalidate()
    if (!started.current) {
      started.current = true
      onReady(true)
    }
  })
  return <primitive object={knot.root} />
}

/* Alternate YF banner. Enable the renderer in emblem.ts alongside this component.
function Emblem({
  paused,
  wireframe,
  aim,
  onReady,
}: Pick<Props, 'paused' | 'wireframe' | 'onReady'> & { aim: React.RefObject<EmblemAim> }) {
  const emblem = useMemo(() => createEmblem(), [])
  const started = useRef(false)
  useEffect(() => emblem.dispose, [emblem])
  useFrame((_, delta) => {
    emblem.update(aim.current, Math.min(delta, 0.05), paused, wireframe)
    if (!started.current) {
      started.current = true
      onReady(true)
    }
  })
  return <primitive object={emblem.root} />
}
*/

export default function Sculpture({ paused, finish, onReady, onFail }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const aim = useRef({ x: 0, y: 0, spin: 0, dragging: false })
  const drag = useRef<number | null>(null)
  const redraw = useRef<() => void>(null)
  const [active, setActive] = useState(true)
  const [dpr, setDpr] = useState(() => Math.min(window.devicePixelRatio, innerWidth < 760 ? 1.2 : 1.65))
  useEffect(() => {
    let visible = true
    const refresh = () => setActive(visible && !document.hidden)
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      refresh()
    })
    io.observe(box.current!)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      document.removeEventListener('visibilitychange', refresh)
      io.disconnect()
      onReady(false)
    }
  }, [onReady])
  useEffect(() => {
    if (paused || !active) return
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || aim.current.dragging) return
      aim.current.x = (e.clientX / innerWidth) * 2 - 1
      aim.current.y = (e.clientY / innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [active, paused])
  return (
    <div
      className="webgl"
      ref={box}
      onPointerDown={(e) => {
        if (!e.isPrimary) return
        drag.current = e.clientX
        aim.current.dragging = true
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerMove={(e) => {
        if (drag.current === null || !e.isPrimary) return
        aim.current.spin += (e.clientX - drag.current) * 0.012
        drag.current = e.clientX
        if (paused) redraw.current?.()
      }}
      onLostPointerCapture={() => {
        drag.current = null
        aim.current.dragging = false
      }}
    >
      <Boundary onFail={onFail}>
        <Canvas
          frameloop={!active ? 'never' : paused ? 'demand' : 'always'}
          gl={{ alpha: true, antialias: true }}
          dpr={dpr}
          camera={knotCamera}
          onCreated={({ gl, invalidate }) => {
            redraw.current = invalidate
            gl.domElement.addEventListener('webglcontextlost', () => onFail(true), { once: true })
          }}
        >
          <PerformanceMonitor bounds={() => [32, 55]} onDecline={() => setDpr(1)} />
          <Knot aim={aim} onReady={onReady} paused={paused} finish={finish} />
          {/* <Emblem aim={aim} onReady={onReady} paused={paused} wireframe={wireframe} /> */}
        </Canvas>
      </Boundary>
    </div>
  )
}
