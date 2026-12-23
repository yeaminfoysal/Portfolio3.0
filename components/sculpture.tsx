'use client'

import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import type { Mesh, ShaderMaterial } from 'three'
import {
  createKnot,
  fragment,
  knotCamera,
  knotRotation,
  rotateKnot,
  updateMesh,
  vertex,
  type Aim,
} from './knot'
// import { createEmblem, type Aim as EmblemAim } from './emblem'

interface Props {
  paused: boolean
  wireframe: boolean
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
  wireframe,
  aim,
  onReady,
}: Pick<Props, 'paused' | 'wireframe' | 'onReady'> & { aim: React.RefObject<Aim> }) {
  const knot = useRef<Mesh>(null)
  const material = useRef<ShaderMaterial>(null)
  const geometry = useMemo(() => createKnot(), [])
  const uniforms = useMemo(() => ({ meshMix: { value: 0 } }), [])
  const clock = useRef(0)
  const started = useRef(false)
  useFrame((_, delta) => {
    if (!knot.current) return
    const dt = started.current ? Math.min(delta, 0.05) : 0
    if (!paused) clock.current += dt
    if (material.current) updateMesh(material.current.uniforms.meshMix, wireframe, dt)
    rotateKnot(knot.current.rotation, aim.current, dt, clock.current)
    if (!started.current) {
      started.current = true
      onReady(true)
    }
  })
  return (
    <mesh geometry={geometry} ref={knot} rotation={knotRotation}>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertex}
        fragmentShader={fragment}
      />
    </mesh>
  )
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

export default function Sculpture({ paused, wireframe, onReady, onFail }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const aim = useRef({ x: 0, y: 0, spin: 0, dragging: false })
  const drag = useRef<number | null>(null)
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
      }}
      onLostPointerCapture={() => {
        drag.current = null
        aim.current.dragging = false
      }}
    >
      <Boundary onFail={onFail}>
        <Canvas
          frameloop={active ? 'always' : 'never'}
          gl={{ alpha: true, antialias: true }}
          dpr={dpr}
          camera={knotCamera}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener('webglcontextlost', () => onFail(true), { once: true })
          }}
        >
          <PerformanceMonitor bounds={() => [32, 55]} onDecline={() => setDpr(1)} />
          <Knot aim={aim} onReady={onReady} paused={paused} wireframe={wireframe} />
          {/* <Emblem aim={aim} onReady={onReady} paused={paused} wireframe={wireframe} /> */}
        </Canvas>
      </Boundary>
    </div>
  )
}
