'use client'

import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import type { Mesh, ShaderMaterial } from 'three'
import { createKnot, rotateKnot, updateMesh, vertex, fragment, type Aim } from './knot'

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
    const dt = Math.min(delta, 0.05)
    if (!paused) clock.current += dt
    if (material.current) updateMesh(material.current.uniforms.meshMix, wireframe, dt)
    rotateKnot(knot.current.rotation, aim.current, dt, clock.current)
    if (!started.current) {
      started.current = true
      onReady(true)
    }
  })
  return (
    <mesh geometry={geometry} ref={knot} rotation={[0.1, -0.14, 0.42]}>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertex}
        fragmentShader={fragment}
      />
    </mesh>
  )
}

export default function Sculpture({ paused, wireframe, onReady, onFail }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const aim = useRef({ x: 0, y: 0, spin: 0 })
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
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && drag.current === null && visible) {
        aim.current.x = (e.clientX / innerWidth) * 2 - 1
        aim.current.y = (e.clientY / innerHeight) * 2 - 1
      }
    }
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('pointermove', move)
    return () => {
      window.removeEventListener('pointermove', move)
      document.removeEventListener('visibilitychange', refresh)
      io.disconnect()
      onReady(false)
    }
  }, [onReady])
  return (
    <div
      className="webgl"
      ref={box}
      onPointerDown={(e) => {
        if (!e.isPrimary) return
        drag.current = e.clientX
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerMove={(e) => {
        if (drag.current === null || !e.isPrimary) return
        aim.current.spin += (e.clientX - drag.current) * 0.012
        drag.current = e.clientX
      }}
      onLostPointerCapture={() => {
        drag.current = null
      }}
    >
      <Boundary onFail={onFail}>
        <Canvas
          frameloop={active ? 'always' : 'never'}
          gl={{ alpha: true, antialias: true }}
          dpr={dpr}
          camera={{ position: [0, 0, 12.6], fov: 36 }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener('webglcontextlost', () => onFail(true), { once: true })
          }}
        >
          <PerformanceMonitor bounds={() => [32, 55]} onDecline={() => setDpr(1)} />
          <Knot aim={aim} onReady={onReady} paused={paused} wireframe={wireframe} />
        </Canvas>
      </Boundary>
    </div>
  )
}
