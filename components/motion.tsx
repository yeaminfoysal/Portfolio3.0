'use client'

import type { ReactNode, PointerEvent } from 'react'
import { motion, useMotionTemplate, useMotionValue, useSpring, useReducedMotion } from 'framer-motion'

type HoverProps = { children: ReactNode; className?: string }

export function Tilt({ children, className = '', reveal = true }: HoverProps & { reveal?: boolean }) {
  const reduce = useReducedMotion()
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const lightX = useMotionValue(50)
  const lightY = useMotionValue(50)
  const rotateX = useSpring(x, { stiffness: 220, damping: 24 })
  const rotateY = useSpring(y, { stiffness: 220, damping: 24 })
  const glare = useMotionTemplate`radial-gradient(340px circle at ${lightX}% ${lightY}%, #adcaff2b, transparent 80%)`
  function move(e: PointerEvent<HTMLDivElement>) {
    if (reduce || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    const u = (e.clientX - r.left) / r.width,
      v = (e.clientY - r.top) / r.height
    lightX.set(u * 100)
    lightY.set(v * 100)
    x.set((0.5 - v) * 9)
    y.set((u - 0.5) * 9)
  }
  return (
    <div
      className={'tilt-space ' + className}
      data-enter={reveal || undefined}
      onPointerEnter={move}
      onPointerMove={move}
      onPointerLeave={() => {
        x.set(0)
        y.set(0)
      }}
    >
      <motion.div className="glass" style={{ rotateX, rotateY }}>
        {children}
        <motion.span className="glare" style={{ background: glare }} aria-hidden />
      </motion.div>
    </div>
  )
}

export function Magnetic({
  href,
  children,
  primary = false,
}: HoverProps & { href: string; primary?: boolean }) {
  const reduce = useReducedMotion()
  const x = useSpring(0),
    y = useSpring(0)
  return (
    <motion.a
      href={href}
      className={'action ' + (primary ? 'primary' : 'secondary')}
      style={{ x, y }}
      whileTap={{ scale: 0.97 }}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== 'mouse') return
        const r = e.currentTarget.getBoundingClientRect()
        x.set((e.clientX - r.left - r.width / 2) * 0.055)
        y.set((e.clientY - r.top - r.height / 2) * 0.09)
      }}
      onPointerLeave={() => {
        x.set(0)
        y.set(0)
      }}
    >
      {children}
    </motion.a>
  )
}
