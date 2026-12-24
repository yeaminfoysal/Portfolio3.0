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
  Droplet,
  Grid3X3,
  Sparkles,
  Terminal,
} from 'lucide-react'
import { profile } from '@/content/portfolio'
import { Magnetic } from './motion'
import { TouchSculpture } from './touch-sculpture'
import { MotionCanvas, Orbits, useMotionPreference } from './ambient'
import type { Finish } from './knot'

const Sculpture = dynamic(() => import('./sculpture'), { ssr: false })
const finishes = [
  { id: 'glass', name: 'Glass', icon: Droplet, alt: 'A trefoil knot of liquid chrome and sapphire glass' },
  { id: 'wireframe', name: 'Wireframe', icon: Grid3X3, alt: 'A cyan wireframe trefoil knot' },
  { id: 'particles', name: 'Particles', icon: Sparkles, alt: 'A trefoil knot of blue and violet particles' },
] as const

export default function Hero() {
  const reduced = useMotionPreference()
  const [ready, setReady] = useState(false)
  const [paused, setPaused] = useState(false)
  const [finish, setFinish] = useState<Finish>('glass')
  const [failed, setFailed] = useState(false)
  const [enabled, setEnabled] = useState(false)
  const [worker, setWorker] = useState(false)
  const [fallback, setFallback] = useState(false)
  useEffect(() => {
    if (reduced || enabled || (worker && !fallback) || !window.WebGL2RenderingContext) return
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
  }, [reduced, enabled, worker, fallback])
  const live = ready && !failed && !reduced
  const style = finishes.find(({ id }) => live && id === finish) ?? finishes[0]
  return (
    <section id="home" className="hero" data-paused={paused}>
      <div className="sky loop" aria-hidden />
      <MotionCanvas shape="wave" paused={paused} />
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
        <div className="hero-stage" data-finish={live ? finish : undefined}>
          <div className="hero-depth">
            <div className="orbit-plane" aria-hidden>
              <Orbits />
              <i className="spark s1 loop" />
              <i className="spark s2 loop" />
              <i className="spark s3 loop" />
            </div>
            <div className="sculpture" data-live={live ? 'true' : 'false'}>
              <picture>
                <source media="(max-width: 760px)" srcSet="/hero-small.webp" />
                <Image
                  src="/hero.webp"
                  width={1080}
                  height={1080}
                  alt={style.alt}
                  loading="eager"
                  fetchPriority="high"
                  className="poster"
                />
              </picture>
              {!reduced && worker && !fallback && (
                <TouchSculpture
                  paused={paused}
                  finish={finish}
                  onReady={setReady}
                  onFallback={setFallback}
                />
              )}
              {enabled && !failed && !reduced && (!worker || fallback) && (
                <Sculpture paused={paused} finish={finish} onReady={setReady} onFail={setFailed} />
              )}
            </div>
            <Orbits front />
            <div className="code-orbit" aria-hidden>
              <i className="loop">
                <CodeXml strokeWidth={1.7} />
              </i>
              <i className="loop">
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
              <div className="finishes" role="group" aria-label="Sculpture style">
                {finishes.map(({ id, name, icon: Icon }) => (
                  <button
                    key={id}
                    aria-pressed={finish === id}
                    onClick={() => setFinish(finish === id ? 'glass' : id)}
                  >
                    <Icon size={15} aria-hidden />
                    {name}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setPaused((v) => !v)}
                aria-label={paused ? 'Resume rotation' : 'Pause rotation'}
              >
                {paused ? <Play size={15} /> : <Pause size={15} />}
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
