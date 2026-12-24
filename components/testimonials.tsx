'use client'

import Image from 'next/image'
import { useRef, useState, type CSSProperties } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play, Quote } from 'lucide-react'
import { profile, testimonials } from '@/content/portfolio'
import { Heading } from './sections'

const count = testimonials.length
const formatPosition = (n: number) => String(n).padStart(2, '0')

function cardPosition(offset: number) {
  if (offset === 0) return 'front'
  if (offset === 1) return 'right'
  if (offset === count - 1) return 'left'
  return 'back'
}

function Portraits({ index }: { index: number }) {
  return (
    <div className="review-art" aria-hidden>
      <div className="review-deck">
        {testimonials.map(({ name, portrait }, i) => {
          const offset = (i - index + count) % count
          return (
            <div key={name} className="review-photo" data-side={cardPosition(offset)}>
              <Image src={portrait} alt="" width={800} height={800} draggable={false} />
            </div>
          )
        })}
        <span className="review-mark loop">
          <Quote fill="currentColor" strokeWidth={0} />
        </span>
        <i className="review-star loop" />
        <i className="review-star loop" />
      </div>
    </div>
  )
}

export default function Testimonials() {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const start = useRef<{ x: number; y: number } | null>(null)
  if (!count) return null

  function select(next: number) {
    setPaused(true)
    setIndex((next + count) % count)
  }

  return (
    <section
      id="feedback"
      className="section wrap"
      data-reveal
      aria-label="Testimonials"
      aria-roledescription="carousel"
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault()
          select(index + (e.key === 'ArrowLeft' ? -1 : 1))
        }
      }}
    >
      <Heading index="08" label="In their words" title="Testimonials" />
      <div
        className="review-frame"
        style={{ '--review-color': testimonials[index].color } as CSSProperties}
        data-enter
        data-paused={paused}
        onTouchStart={(e) => {
          const touch = e.touches[0]
          start.current = e.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null
        }}
        onTouchCancel={() => {
          start.current = null
        }}
        onTouchEnd={(e) => {
          if (!start.current) return
          const touch = e.changedTouches[0]
          const dx = touch.clientX - start.current.x
          const dy = touch.clientY - start.current.y
          start.current = null
          if (Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.4)) select(index + (dx < 0 ? 1 : -1))
        }}
      >
        <Portraits index={index} />
        <div className="review-body">
          <div className="reviews" aria-live={paused ? 'polite' : 'off'} aria-atomic="true">
            {testimonials.map(({ name, role, quote, highlight, sample }, i) => (
              <figure key={name} aria-hidden={index !== i}>
                <blockquote>
                  “{quote} <span>{highlight}”</span>
                </blockquote>
                <figcaption>
                  <strong>{name}</strong>
                  <p>{role}</p>
                  {sample && <span className="sample">Sample</span>}
                </figcaption>
              </figure>
            ))}
          </div>
          {count > 1 && (
            <div
              className="review-nav"
              onFocus={(e) => {
                if (e.target.matches(':focus-visible')) setPaused(true)
              }}
            >
              <div className="review-steps">
                {testimonials.map(({ name, portrait }, i) => (
                  <button
                    key={name}
                    onClick={() => select(i)}
                    aria-label={'Show testimonial from ' + name}
                    aria-pressed={index === i}
                  >
                    <Image src={portrait} width={40} height={40} alt="" draggable={false} />
                  </button>
                ))}
              </div>
              <div className="review-progress" aria-hidden>
                {formatPosition(index + 1)}
                <span>
                  {/* The progress animation also drives autoplay so both pause together. */}
                  <i
                    key={index}
                    className="loop"
                    onAnimationEnd={() => {
                      if (!paused) setIndex((i) => (i + 1) % count)
                    }}
                  />
                </span>
                {formatPosition(count)}
              </div>
              <button
                className="circle-arrow"
                onClick={() => select(index - 1)}
                aria-label="Previous testimonial"
              >
                <ArrowLeft size={20} />
              </button>
              <button
                className="circle-arrow review-play"
                aria-label={paused ? 'Play testimonials' : 'Pause testimonials'}
                onClick={() => setPaused((value) => !value)}
              >
                {paused ? <Play size={15} /> : <Pause size={15} />}
              </button>
              <button
                className="circle-arrow"
                onClick={() => select(index + 1)}
                aria-label="Next testimonial"
              >
                <ArrowRight size={20} />
              </button>
            </div>
          )}
        </div>
      </div>
      {profile.email && (
        <a className="text-link mt-6" href={'mailto:' + profile.email + '?subject=Portfolio%20feedback'}>
          Leave feedback <ArrowUpRight size={16} />
        </a>
      )}
    </section>
  )
}
