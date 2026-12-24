'use client'

import { useEffect, useRef } from 'react'
import type { Finish } from './knot'
import type { DrawMessage } from './knot.worker'
// import type { DrawMessage } from './emblem.worker'

type Props = {
  paused: boolean
  finish: Finish
  onReady: (ready: boolean) => void
  onFallback: (failed: boolean) => void
}

// Give touch devices the same scene without compiling the shaders or
// animating geometry on the thread that handles page scrolling.
export function TouchSculpture({ paused, finish, onReady, onFallback }: Props) {
  const container = useRef<HTMLDivElement>(null)
  const worker = useRef<Worker | null>(null)
  const drag = useRef<number | null>(null)
  useEffect(() => {
    const host = container.current!
    const canvas = document.createElement('canvas')
    let thread: Worker
    try {
      thread = new Worker(new URL('./knot.worker.ts', import.meta.url), { type: 'module' })
      // thread = new Worker(new URL('./emblem.worker.ts', import.meta.url), { type: 'module' })
    } catch {
      onFallback(true)
      return
    }
    worker.current = thread
    const send = (data: DrawMessage) => thread.postMessage(data)
    const fail = () => {
      onReady(false)
      onFallback(true)
    }
    thread.onerror = (event) => {
      event.preventDefault()
      fail()
    }
    thread.onmessage = ({ data }) => (data === 'ready' ? onReady(true) : fail())
    const size = () => Math.round(host.clientWidth * Math.min(devicePixelRatio, 1.35))
    host.append(canvas)
    const offscreen = canvas.transferControlToOffscreen()
    thread.postMessage({ canvas: offscreen, size: size() }, [offscreen])
    const resize = new ResizeObserver(() => send({ size: size() }))
    resize.observe(host)
    let near = true
    const sync = () => send({ visible: near && !document.hidden })
    const io = new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting
      sync()
    })
    io.observe(host)
    document.addEventListener('visibilitychange', sync)
    return () => {
      document.removeEventListener('visibilitychange', sync)
      resize.disconnect()
      io.disconnect()
      thread.terminate()
      worker.current = null
      canvas.remove()
      onReady(false)
    }
  }, [onFallback, onReady])
  useEffect(() => {
    worker.current?.postMessage({ paused, finish } satisfies DrawMessage)
  }, [paused, finish])
  return (
    <div
      className="webgl"
      ref={container}
      onPointerDown={(e) => {
        if (!e.isPrimary) return
        drag.current = e.clientX
        // worker.current?.postMessage({ dragging: true })
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerMove={(e) => {
        if (!e.isPrimary || drag.current === null) return
        worker.current?.postMessage({ drag: e.clientX - drag.current })
        drag.current = e.clientX
      }}
      onLostPointerCapture={() => {
        drag.current = null
        // worker.current?.postMessage({ dragging: false })
      }}
    />
  )
}
