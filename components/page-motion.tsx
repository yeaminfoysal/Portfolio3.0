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

      // Only prepare animation targets near the viewport. This keeps the
      // first render cheap even when the portfolio contains many projects.
      const mobile = matchMedia('(max-width: 760px)').matches
      const reveals = gsap.context(() => {})
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue
            const group = entry.target
            observer.unobserve(group)
            reveals.add(() => {
              const heading = group.querySelector('h2')
              if (heading) {
                gsap.from(heading, {
                  scrollTrigger: { trigger: heading, start: 'top 90%', once: true },
                  y: 18,
                  filter: 'blur(7px)',
                  opacity: 0,
                  ease: 'power2.out',
                  duration: 0.68,
                  clearProps: 'filter,transform,opacity',
                })
              }
              const cards = group.querySelectorAll<HTMLElement>('[data-enter]')
              gsap.set(cards, { y: mobile ? 15 : 30, opacity: 0 })
              ScrollTrigger.batch(Array.from(cards), {
                start: 'top 93%',
                once: true,
                interval: 0.09,
                batchMax: 4,
                onEnter: (batch) =>
                  gsap.to(batch, {
                    y: 0,
                    opacity: 1,
                    duration: 0.78,
                    stagger: 0.085,
                    ease: 'power3.out',
                    clearProps: 'transform,opacity',
                  }),
              })
              const progress = group.querySelector('.timeline-progress')
              if (progress) {
                gsap.from(progress, {
                  scaleY: 0,
                  transformOrigin: 'top',
                  ease: 'none',
                  scrollTrigger: { trigger: '.timeline', start: 'top 70%', end: 'bottom 60%', scrub: 0.4 },
                })
              }
            })
          }
        },
        { rootMargin: '300px 0px' },
      )
      document.querySelectorAll('[data-reveal]').forEach((section) => observer.observe(section))
      if (!mobile) {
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
      }
      return () => {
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
