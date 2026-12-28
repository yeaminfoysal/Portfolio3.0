'use client'

import { useContext, useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import Image from 'next/image'
import { animate, useMotionValue, useSpring } from 'framer-motion'
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Download,
  FileText,
  Globe2,
  GraduationCap,
  Sparkle,
  type LucideIcon,
} from 'lucide-react'
import { profile } from '@/content/portfolio'
import { AmbientPaused, useMotionPreference } from './ambient'
import { codePortrait, type CodePortrait } from './code-portrait'
import { Heading } from './sections'

// These words in the text show the whole portrait as a photo or as code.
const sides: Record<string, number> = { design: 1, code: 0 }
// The first sentence is set large.
const [lead] = profile.about.match(/^.*?[.!?](?=\s|$)/) ?? [profile.about]
const details = profile.about.slice(lead.length).trim()

function Location() {
  const [time, setTime] = useState('')
  useEffect(() => {
    if (!profile.timezone) return
    const format = new Intl.DateTimeFormat('en', {
      timeZone: profile.timezone,
      hour: 'numeric',
      minute: '2-digit',
    })
    const update = () => setTime(format.format(new Date()))
    update()
    const timer = setInterval(update, 15000)
    return () => clearInterval(timer)
  }, [])
  return (
    <>
      {profile.location} {time && <span className="about-time">{time}</span>}
    </>
  )
}

type FactProps = { icon: LucideIcon; turns?: boolean; name: string; children: ReactNode }
function Fact({ icon: Icon, turns, name, children }: FactProps) {
  return (
    <div data-enter>
      <dt>
        <Icon size={16} className={turns ? 'loop' : undefined} aria-hidden /> {name}
      </dt>
      <dd>{children}</dd>
    </div>
  )
}

export default function About({ code }: { code: string }) {
  const still = useContext(AmbientPaused)
  const reduced = useMotionPreference()
  const section = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [photo, setPhoto] = useState<HTMLImageElement>()
  const [portrait, setPortrait] = useState<CodePortrait>()
  // How much of the portrait is a photo, from 0 to 1. The rest of it is code. The edge between them
  // follows the pointer, and then returns to the place that was kept last.
  const [kept, setKept] = useState(0.5)
  const percent = Math.round(kept * 100)
  const share = useMotionValue(1)
  const smooth = useSpring(share, { stiffness: 190, damping: 27 })
  const near = useSpring(0, { stiffness: 120, damping: 26 })
  const pointer = useRef({ x: 0.5, y: 0.5 })
  const time = useRef(0)
  const [shown, setShown] = useState(false)

  function lean(to = kept) {
    if (!portrait) return
    setShown(true)
    share.stop()
    share.set(to)
    if (reduced) smooth.jump(to)
  }
  function keep(to: number) {
    setKept(to)
    lean(to)
  }
  function follow(event: PointerEvent<HTMLElement>) {
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect()
    pointer.current = { x: (event.clientX - left) / width, y: (event.clientY - top) / height }
    if (!reduced) near.set(1)
    lean(Math.min(1, Math.max(0, pointer.current.x)))
  }
  function drop(event: PointerEvent<HTMLElement>) {
    follow(event)
    keep(share.get())
  }
  function leave() {
    near.set(0)
    lean()
  }

  // Prepare the code once the portrait comes close. Without WebGL it stays a photo.
  useEffect(() => {
    if (!photo) return
    let live = true
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        codePortrait(canvas.current!, photo, code).then(
          (made) => live && setPortrait(made),
          () => {},
        )
      },
      { rootMargin: '400px' },
    )
    observer.observe(photo)
    return () => {
      live = false
      observer.disconnect()
    }
  }, [photo, code])

  useEffect(() => {
    if (!portrait) return
    const el = canvas.current!
    // Only these two follow the edge. A variable further up would make the browser update them all.
    const linked = section.current!.querySelectorAll<HTMLElement>('.portrait-bar, .about-lead')
    let frame = 0
    let last = 0
    let inView = false
    const moving = !still && !reduced
    function draw() {
      const part = smooth.get()
      // At both ends the edge has to leave the picture completely.
      const edge = part + 0.2 * (2 * part - 1) ** 5
      portrait!.draw({ edge, near: near.get(), time: time.current, ...pointer.current })
      linked.forEach((node) => node.style.setProperty('--share', part.toFixed(4)))
    }
    function loop(now: number) {
      const busy = smooth.isAnimating() || near.isAnimating()
      frame = inView && (moving || busy) ? requestAnimationFrame(loop) : 0
      if (busy || !frame || now - last > 1000 / 30 - 1) {
        if (moving) time.current += Math.min(now - last, 70) / 1000
        last = now
        draw()
      }
    }
    const wake = () => {
      if (!frame && inView) frame = requestAnimationFrame(loop)
    }
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      wake()
    })
    const sizes = new ResizeObserver(() => {
      portrait.fit()
      draw()
    })
    observer.observe(el)
    sizes.observe(el)
    const stops = [smooth.on('change', wake), near.on('change', wake)]
    const lost = () => setPortrait(undefined)
    el.addEventListener('webglcontextlost', lost)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      sizes.disconnect()
      stops.forEach((stop) => stop())
      el.removeEventListener('webglcontextlost', lost)
    }
  }, [portrait, still, reduced, smooth, near])

  // The first time, the code takes over the whole photo and then gives one half back.
  useEffect(() => {
    if (!portrait || shown) return
    if (reduced) {
      share.set(0.5)
      smooth.jump(0.5)
      return
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        animate(share, [1, 0, 0, 0.5], {
          delay: 0.6,
          duration: 3,
          times: [0, 0.45, 0.6, 1],
          ease: ['easeInOut', 'linear', 'easeInOut'],
        })
      },
      { threshold: 0.55 },
    )
    observer.observe(canvas.current!)
    return () => {
      observer.disconnect()
      share.stop()
    }
  }, [portrait, reduced, shown, share, smooth])

  return (
    <section id="about" className="section wrap about" ref={section} data-ready={!!portrait} data-reveal>
      <Heading index="01" label="About" title="A little about me" />
      {profile.portrait && (
        <figure className="portrait" data-enter>
          <div
            className="portrait-view"
            onPointerMove={follow}
            onPointerUp={drop}
            onPointerLeave={leave}
          >
            <span className="halo" aria-hidden>
              {[0, 1, 2, 3, 4].map((i) => (
                <i key={i} className="loop" style={{ animationDelay: -i * 1.55 + 's' }} />
              ))}
            </span>
            <Image
              src={profile.portrait}
              width={840}
              height={1119}
              alt={'Portrait of ' + profile.name}
              draggable={false}
              onLoad={(event) => setPhoto(event.currentTarget)}
            />
            <canvas ref={canvas} aria-hidden />
            <div className="portrait-bar">
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={percent}
                aria-label="Design and code in the portrait"
                aria-valuetext={`${percent}% design, ${100 - percent}% code`}
                onChange={(event) => keep(+event.target.value / 100)}
              />
              <i />
              <span aria-hidden>Design</span>
              <span aria-hidden>Code</span>
            </div>
          </div>
          <figcaption>The code you see draws this portrait.</figcaption>
        </figure>
      )}
      <div className="about-copy">
        <h3 data-enter>{profile.name}</h3>
        <p className="about-lead" data-enter>
          {lead.split(/\b(design|code)\b/i).map((part, i) => {
            if (i % 2 === 0) return part
            const side = sides[part.toLowerCase()]
            return (
              <span
                key={i}
                className="about-word"
                data-word={part.toLowerCase()}
                onPointerEnter={() => lean(side)}
                onPointerLeave={() => lean()}
                onClick={() => portrait && keep(kept === side ? 0.5 : side)}
              >
                {part}
              </span>
            )
          })}
        </p>
        {details && (
          <p className="muted" data-enter>
            {details}
          </p>
        )}
        <dl>
          <Fact icon={GraduationCap} name="Background">
            Computer Science and Engineering
            <a className="text-link" href="#education">
              Education <ArrowUpRight size={16} />
            </a>
          </Fact>
          <Fact icon={Sparkle} turns name="Right now">
            {profile.interests}
          </Fact>
          {profile.location && (
            <Fact icon={Globe2} name="Based in">
              <Location />
            </Fact>
          )}
          {profile.availability && (
            <Fact icon={BriefcaseBusiness} name="Availability">
              {profile.availability}
            </Fact>
          )}
          {profile.resume && (
            <Fact icon={FileText} name="Résumé">
              <a className="text-link" href={profile.resume} aria-label="Download résumé" download>
                Download <Download size={16} />
              </a>
            </Fact>
          )}
        </dl>
      </div>
    </section>
  )
}
