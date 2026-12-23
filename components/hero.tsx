'use client'

import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import {
  ArrowDown,
  ArrowUpRight,
  MoveHorizontal,
  Pause,
  Play,
  Braces,
  CodeXml,
  Box,
  Grid3X3,
  Terminal,
} from 'lucide-react'
import { useReducedMotion } from 'framer-motion'
import { profile } from '@/content/portfolio'
import { Magnetic } from './motion'
import { TouchSculpture } from './touch-sculpture'

const Sculpture = dynamic(() => import('./sculpture'), { ssr: false })

function Contours() {
  return (
    <svg className="contours" aria-hidden viewBox="0 0 1440 480" preserveAspectRatio="none" fill="none">
      <defs>
        <linearGradient id="wave-ink">
          <stop stopColor="#4579ff" />
          <stop offset=".31" stopColor="#609fff" stopOpacity=".22" />
          <stop offset=".64" stopColor="#3759ff" />
          <stop offset="1" stopColor="#7bdfff" />
        </linearGradient>
      </defs>
      <g stroke="url(#wave-ink)" strokeWidth=".8">
        {Array.from({ length: 32 }, (_, i) => (
          <path
            key={i}
            d={`M-60 ${145 + i * 8} C260 ${580 - i * 7} 515 ${120 + i * 12} 820 ${316 + i * 3} S1240 ${370 - i * 9} 1510 ${20 + i * 9}`}
          />
        ))}
      </g>
    </svg>
  )
}

export default function Hero() {
  const reduced = useReducedMotion()
  const [ready, setReady] = useState(false)
  const [paused, setPaused] = useState(false)
  const [wireframe, setWireframe] = useState(false)
  const [failed, setFailed] = useState(false)
  const [enabled, setEnabled] = useState(false)
  const [worker, setWorker] = useState(false)
  const [fallback, setFallback] = useState(false)
  useEffect(() => {
    if (reduced || !window.WebGL2RenderingContext) return
    // Keep GPU initialization off the initial React commit.
    function enable() {
      if (
        !fallback &&
        matchMedia('(pointer: coarse)').matches &&
        window.Worker &&
        'transferControlToOffscreen' in HTMLCanvasElement.prototype
      ) {
        setWorker(true)
        return
      }
      const canvas = document.createElement('canvas')
      const context = canvas.getContext('webgl2')
      if (!context) return
      context.getExtension('WEBGL_lose_context')?.loseContext()
      setEnabled(true)
    }
    if (window.requestIdleCallback) {
      const id = window.requestIdleCallback(enable, { timeout: 1500 })
      return () => window.cancelIdleCallback(id)
    }
    const id = setTimeout(enable, 100)
    return () => clearTimeout(id)
  }, [reduced, fallback])
  const live = ready && !failed && !reduced
  return (
    <section id="home" className="hero">
      <div className="sky" aria-hidden="true" />
      <Contours />
      <div className="wrap hero-layout">
        <div className="hero-copy">
          <p className="kicker prompt">
            <Terminal size={19} aria-hidden />
            <b>Design + Engineering</b>
          </p>
          <h1 className={profile.name.length > 4 ? 'long-name' : ''}>
            Hi, I’m <span>{profile.name}.</span>
          </h1>
          <p className="intro">{profile.intro}</p>
          <div className="buttons flex flex-wrap">
            <Magnetic href="#projects" primary>
              View my work <ArrowDown size={18} />
            </Magnetic>
            <Magnetic href="#contact">
              Get in touch <ArrowUpRight size={18} />
            </Magnetic>
          </div>
        </div>
        <div className="hero-stage" data-paused={paused}>
          <div className="hero-depth">
            <div className="orbit-plane" aria-hidden>
              <div className="orbit">
                <i />
                <b />
              </div>
              <div className="orbit orbit2">
                <i />
              </div>
              <i className="spark s1" />
              <i className="spark s2" />
              <i className="spark s3" />
            </div>
            <div className="sculpture" data-live={live ? 'true' : 'false'}>
              <picture>
                <source media="(max-width: 760px)" srcSet="/hero-small.webp" />
                <Image
                  src="/hero.webp"
                  width={1080}
                  height={1080}
                  alt="A trefoil knot of liquid chrome and sapphire glass"
                  loading="eager"
                  fetchPriority="high"
                  className="poster"
                />
              </picture>
              {!reduced && worker && !fallback && (
                <TouchSculpture
                  paused={paused}
                  wireframe={wireframe}
                  onReady={setReady}
                  onFallback={setFallback}
                />
              )}
              {enabled && !failed && !reduced && (!worker || fallback) && (
                <Sculpture paused={paused} wireframe={wireframe} onReady={setReady} onFail={setFailed} />
              )}
            </div>
            <div className="code-orbit" aria-hidden>
              <i>
                <CodeXml strokeWidth={1.7} />
              </i>
              <i>
                <Braces strokeWidth={1.75} />
              </i>
            </div>
          </div>
          {live && (
            <div className="object-controls">
              <span>
                <MoveHorizontal size={16} /> <span className="desktop-only">Drag</span>
                <span className="touch-only">Swipe</span> to rotate
              </span>
              <button
                className="mesh-toggle"
                aria-label="Wireframe"
                aria-pressed={wireframe}
                onClick={() => setWireframe((value) => !value)}
              >
                {wireframe ? <Box size={15} /> : <Grid3X3 size={15} />}
                {wireframe ? 'Solid' : 'Wireframe'}
              </button>
              <button
                onClick={() => setPaused((v) => !v)}
                aria-label={paused ? 'Resume rotation' : 'Pause rotation'}
              >
                {paused ? <Play size={12} /> : <Pause size={12} />}
              </button>
            </div>
          )}
        </div>
        <a href="#projects" className="scroll-prompt">
          <i />
          Scroll to explore
        </a>
      </div>
    </section>
  )
}
