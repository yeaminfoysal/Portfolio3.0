'use client'

import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger, useGSAP)

export default function PageMotion({ locked }: { locked: boolean }) {
  const reduce = useReducedMotion()
  const scroll = useRef<Lenis | null>(null)
  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const lenis = new Lenis({ autoRaf: false, anchors: true, duration: 1.05, syncTouch: false })
      scroll.current = lenis
      const tick = (s: number) => lenis.raf(s * 1000)
      lenis.on('scroll', ScrollTrigger.update)
      gsap.ticker.add(tick)
      gsap.ticker.lagSmoothing(0)

      // The SVG stays readable without JS. Replay the same short timeline on
      // pointer and keyboard interaction, without stacking multiple animations.
      const events = new AbortController()
      document.querySelectorAll<SVGSVGElement>('.yf-mark').forEach((mark) => {
        const link = mark.closest('a')
        if (!link) return
        const trace = gsap.timeline({ paused: true })
        trace.to(mark.querySelectorAll('.mark-fill'), { opacity: 0.24, duration: 0.12 }, 0)
        trace.to(
          mark.querySelectorAll('.mark-pen'),
          {
            strokeDashoffset: 0,
            duration: 0.55,
            stagger: 0.09,
            ease: 'power2.inOut',
          },
          0,
        )
        trace.to(
          mark.querySelectorAll('.mark-fill'),
          {
            opacity: 1,
            duration: 0.3,
            stagger: 0.08,
          },
          0.38,
        )
        trace.to(mark.querySelectorAll('.mark-pen'), { opacity: 0, duration: 0.23 }, 0.6)
        trace.fromTo(
          mark.querySelector('.mark-light'),
          { x: 0 },
          { x: 124, duration: 0.64, ease: 'power2.inOut' },
          0.45,
        )
        const replay = () => {
          if (!trace.isActive()) trace.restart()
        }
        if (link.closest('footer')) {
          ScrollTrigger.create({ trigger: link, start: 'top 95%', once: true, onEnter: replay })
        } else replay()
        link.addEventListener('pointerenter', replay, { signal: events.signal })
        link.addEventListener('focus', replay, { signal: events.signal })
      })

      // Only prepare animation targets near the viewport. This keeps the
      // first render cheap even when the portfolio contains many projects.
      const smallScreen = matchMedia('(max-width: 760px)')
      const reveals = gsap.context(() => {})
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue
            const group = entry.target
            observer.unobserve(group)
            reveals.add(() => {
              const mobile = smallScreen.matches
              const heading = group.querySelector('h2')
              if (heading) {
                const words = heading.querySelectorAll('.reveal-word')
                gsap.from(words.length ? words : heading, {
                  scrollTrigger: { trigger: heading, start: 'top 90%', once: true },
                  yPercent: words.length ? 86 : 28,
                  stagger: 0.065,
                  filter: 'blur(7px)',
                  opacity: 0,
                  ease: 'power2.out',
                  duration: 0.68,
                  clearProps: 'filter,transform,opacity',
                })
              }
              const cards = group.querySelectorAll<HTMLElement>('[data-enter]')
              // Keep the final, formatted number in the static HTML and for screen readers.
              group.querySelectorAll<HTMLElement>('[data-count]').forEach((node, i) => {
                const counter = { value: 0 }
                const format = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })
                const show = () => {
                  node.textContent = format.format(counter.value)
                }
                const final = node.textContent
                show()
                gsap.to(counter, {
                  value: Number(node.dataset.count),
                  ease: 'power3.out',
                  duration: 1.4,
                  delay: mobile ? 0 : i * 0.09,
                  scrollTrigger: { trigger: node, start: 'top 94%', once: true },
                  onUpdate: show,
                })
                reveals.add(() => () => {
                  node.textContent = final
                })
              })
              gsap.set(cards, {
                y: mobile ? 15 : 32,
                x: (_, el) => (el.matches('.timeline article, .tools, .now') ? (mobile ? 12 : 38) : 0),
                scale: (_, el) =>
                  el.matches(
                    '.project, .metric, .lab-frame, .portrait, .orb-wrap, .stack-stage, .review-frame',
                  )
                    ? 0.945
                    : 1,
                opacity: 0,
              })
              ScrollTrigger.batch(Array.from(cards), {
                start: 'top 93%',
                once: true,
                interval: 0.09,
                batchMax: 4,
                onEnter: (batch) => {
                  batch.forEach((card) => {
                    if (card.matches('.lab-frame')) card.classList.add('in-view')
                    const tags = card.querySelectorAll('.tags span')
                    if (tags.length)
                      gsap.from(tags, {
                        opacity: 0,
                        scale: 0.84,
                        y: 8,
                        delay: 0.22,
                        duration: 0.45,
                        stagger: 0.05,
                        ease: 'power2.out',
                        clearProps: 'transform,opacity',
                      })
                  })
                  gsap.to(batch, {
                    y: 0,
                    x: 0,
                    scale: 1,
                    opacity: 1,
                    duration: 0.78,
                    stagger: 0.085,
                    ease: 'power3.out',
                    clearProps: 'transform,opacity',
                  })
                },
              })
              const circuit = group.querySelector('.circuit')
              if (circuit) {
                const wire = gsap.timeline({
                  scrollTrigger: { trigger: circuit, start: 'top 87%', end: 'top 37%', scrub: 0.3 },
                })
                wire.from(circuit.querySelector('.signal-line'), {
                  strokeDashoffset: 1,
                  duration: 1,
                  ease: 'none',
                })
                wire.from(
                  circuit.querySelectorAll('.signal-node'),
                  { opacity: 0, scale: 0, transformOrigin: 'center', duration: 0.09, stagger: 0.33 },
                  0.13,
                )
              }
              const progress = group.querySelector('.timeline-progress')
              if (progress) {
                gsap.from(progress, {
                  scaleY: 0,
                  transformOrigin: 'top',
                  ease: 'none',
                  scrollTrigger: {
                    trigger: '.timeline',
                    start: 'top 70%',
                    end: 'bottom 60%',
                    scrub: 0.4,
                  },
                })
              }
            })
          }
        },
        { rootMargin: '300px 0px' },
      )
      document.querySelectorAll('[data-reveal]').forEach((section) => observer.observe(section))
      const desktop = gsap.matchMedia()
      desktop.add('(min-width: 761px)', () => {
        gsap.fromTo(
          '.cap',
          { yPercent: 5 },
          {
            yPercent: -4,
            ease: 'none',
            scrollTrigger: { trigger: '#education', start: 'top bottom', end: 'bottom top', scrub: 0.6 },
          },
        )
        const rings = document.querySelector('.quote-rings')
        if (rings)
          gsap.to(rings, {
            rotation: 65,
            transformOrigin: 'center',
            ease: 'none',
            scrollTrigger: { trigger: '#feedback', start: 'top bottom', end: 'bottom top', scrub: 0.6 },
          })
        gsap.to('.contours', {
          yPercent: 18,
          ease: 'none',
          scrollTrigger: { trigger: '#home', start: 'top top', end: 'bottom top', scrub: 0.6 },
        })
        gsap.to('.code-orbit', {
          yPercent: -9,
          rotate: -7,
          ease: 'none',
          scrollTrigger: { trigger: '#home', start: 'top top', end: 'bottom top', scrub: 0.65 },
        })
        gsap.to('.hero-depth', {
          yPercent: 9,
          ease: 'none',
          scrollTrigger: {
            trigger: '#home',
            start: 'top top',
            end: 'bottom top',
            scrub: 0.55,
          },
        })
        gsap.utils.toArray<HTMLElement>('.project-art').forEach((art) => {
          gsap.fromTo(
            art,
            { yPercent: -3 },
            {
              yPercent: 3,
              ease: 'none',
              scrollTrigger: {
                trigger: art.parentElement,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.6,
              },
            },
          )
        })
      })
      return () => {
        events.abort()
        desktop.revert()
        observer.disconnect()
        reveals.revert()
        gsap.ticker.remove(tick)
        lenis.destroy()
        scroll.current = null
      }
    })
    return () => mm.revert()
  }, [])
  useEffect(() => {
    if (locked) scroll.current?.stop()
    else scroll.current?.start()
    document.documentElement.classList.toggle('locked', locked)
    return () => document.documentElement.classList.remove('locked')
  }, [locked, reduce])
  return null
}
