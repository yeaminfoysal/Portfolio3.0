'use client'

import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, BriefcaseBusiness, GraduationCap } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { experience, education, recommendations, profile } from '@/content/portfolio'
import { Heading } from './sections'
import { Tilt } from './motion'

function Mortarboard() {
  return (
    <svg viewBox="0 0 400 210" fill="none" aria-hidden className="cap">
      <defs>
        <linearGradient id="cap-top" x1="0" y1="0" x2=".8" y2="1">
          <stop stopColor="#e5f8ff" />
          <stop offset=".33" stopColor="#78baff" />
          <stop offset=".58" stopColor="#2569fc" />
          <stop offset=".82" stopColor="#1536c8" />
          <stop offset="1" stopColor="#8adfff" />
        </linearGradient>
        <linearGradient id="cap-band">
          {['#4178fe', '#071d69', '#365add', '#1937cd', '#629afa', '#163aab', '#091754', '#69a0ff'].map(
            (c, i) => (
              <stop key={c} offset={i / 7} stopColor={c} />
            ),
          )}
        </linearGradient>
        <path id="brim" d="M76 75 200 23 324 75 200 130Z" />
      </defs>
      <g stroke="#79b7ff">
        {[0, 1, 2, 3].map((i) => (
          <ellipse key={i} cx="200" cy="167" rx={92 + i * 32} ry={17 + i * 7} opacity={0.45 - i * 0.1} />
        ))}
        <path d="M200 2V204M48 75H352" strokeDasharray="3 5" opacity=".4" />
        <g className="floating-cap loop">
          <path d="M127 88v48Q200 189 273 136V88" fill="url(#cap-band)" />
          <path d="M127 126Q200 178 273 126M127 131Q200 184 273 131" opacity=".55" />
          <use href="#brim" y="7" fill="url(#cap-band)" />
          <use href="#brim" fill="url(#cap-top)" stroke="#b1e0ff" strokeWidth="1.5" />
          <use href="#brim" transform="translate(16 6) scale(.92)" stroke="#e2faff" opacity=".5" />
          <path d="M200 75 293 93V146" stroke="#e7faff" strokeWidth="2" />
          <ellipse cx="200" cy="75" rx="10" ry="5" fill="url(#cap-band)" stroke="#c9e6ff" />
          <path d="M285 171 291 146H295L301 171Q293 176 285 171Z" fill="url(#cap-band)" />
          <circle cx="293" cy="146" r="4" fill="#daf7ff" />
        </g>
      </g>
      <path
        d="m102 43 2 9 9 2-9 2-2 9-2-9-9-2 9-2Zm208-21 1 6 6 1-6 1-1 6-1-6-6-1 6-1Z"
        fill="#e1f6ff"
      />
    </svg>
  )
}

function Milestone({ item }: { item: typeof education }) {
  return (
    <>
      <p className="date">
        {item.date} {item.sample && <span className="sample">Sample</span>}
      </p>
      <h3>{item.title}</h3>
      <p className="place">{item.place}</p>
      <p className="muted">{item.text}</p>
      <div className="tags">
        {item.tags.map((tag) => (
          <span key={tag}>{tag}</span>
        ))}
      </div>
    </>
  )
}

export function Background() {
  return (
    <section id="experience" className="section wrap" data-reveal>
      <Heading index="06" label="Experience" title="Work & education" />
      <div className="journey">
        <div className="career">
          <p className="journey-label" data-enter>
            <BriefcaseBusiness size={20} /> Industry experience
          </p>
          <div className="timeline">
            <div className="timeline-progress" />
            <div className="timeline-beam loop" aria-hidden />
            {experience.map((item, i) => (
              <article key={item.place} data-enter>
                <div className="employer" aria-hidden>
                  <svg viewBox="0 0 32 32" fill="currentColor">
                    {i % 2 ? (
                      <path d="M1 16 9 5h6L7 16l8 11H9Zm10 0L19 5h6l-8 11 8 11h-6Zm10 0L28 6v20Z" />
                    ) : (
                      <path d="m2 25 8-19h6L8 25Zm9 0 6-15 6 15Zm13-1L17 6h6l7 18Z" />
                    )}
                  </svg>
                </div>
                <Milestone item={item} />
              </article>
            ))}
          </div>
        </div>
        <div id="education">
          <p className="journey-label" data-enter>
            <GraduationCap size={23} /> Education
          </p>
          <Tilt className="degree">
            <div className="degree-art">
              <Mortarboard />
            </div>
            <div className="degree-content">
              <Milestone item={education} />
            </div>
          </Tilt>
        </div>
      </div>
    </section>
  )
}

function Quotation() {
  return (
    <svg aria-hidden viewBox="0 0 360 360" className="quote-art">
      <defs>
        <linearGradient id="chrome" x2=".35" y2="1">
          <stop stopColor="#4a86ff" />
          <stop offset=".26" stopColor="#ebfaff" />
          <stop offset=".42" stopColor="#85caff" />
          <stop offset=".65" stopColor="#1d54f6" />
          <stop offset=".84" stopColor="#071f91" />
          <stop offset="1" stopColor="#79c4ff" />
        </linearGradient>
        <path
          id="quotation"
          d="M170 103c-48 12-78 58-78 114a12 12 0 0 0 12 12h54a12 12 0 0 0 12-12v-49h-31c5-16 15-28 31-38Z"
        />
      </defs>
      <g className="quote-rings" fill="none" stroke="#669eff">
        <g className="turntable loop">
          {Array.from({ length: 30 }, (_, i) => (
            <ellipse
              key={i}
              cx="180"
              cy="180"
              rx="174"
              ry="118"
              transform={'rotate(' + i * 6 + ' 180 180)'}
              opacity={0.13 + (0.24 * i) / 30}
            />
          ))}
          <circle cx="180" cy="6" r="4" fill="#d3f3ff" />
          <circle cx="335" cy="180" r="2.5" fill="#a7cfff" />
        </g>
      </g>
      {[0, 98].map((x) => (
        <g key={x} transform={'translate(' + x + ' 8)'}>
          <use href="#quotation" y="7" fill="#07167e" stroke="#507dfe" />
          <use href="#quotation" fill="url(#chrome)" stroke="#b0e3ff" />
        </g>
      ))}
    </svg>
  )
}

export function Feedback() {
  const [index, setIndex] = useState(0)
  const start = useRef<{ x: number; y: number } | null>(null)
  const reduce = useReducedMotion()
  const count = recommendations.length
  function move(step: number) {
    setIndex((i) => (i + step + count) % count)
  }
  if (!count) return null
  return (
    <section
      id="feedback"
      className="section wrap"
      data-reveal
      aria-label="Feedback"
      aria-roledescription="carousel"
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault()
          move(e.key === 'ArrowLeft' ? -1 : 1)
        }
      }}
    >
      <Heading index="07" label="Feedback" title="Recommendations" />
      <div
        className="review-frame"
        data-enter
        onTouchStart={(e) => {
          const touch = e.touches[0]
          start.current = e.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null
        }}
        onTouchEnd={(e) => {
          if (!start.current) return
          const touch = e.changedTouches[0]
          const dx = touch.clientX - start.current.x
          const dy = touch.clientY - start.current.y
          if (Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.4)) move(dx < 0 ? 1 : -1)
          start.current = null
        }}
      >
        <Quotation />
        <div className="review-body">
          <div className="reviews" aria-live="polite" aria-atomic="true">
            {recommendations.map(({ name, role, quote, sample }, i) => (
              <motion.figure
                key={name}
                aria-hidden={index !== i}
                initial={{ opacity: i === 0 ? 1 : 0, x: 0 }}
                animate={{
                  opacity: index === i ? 1 : 0,
                  x: index === i || reduce ? 0 : i < index ? -25 : 25,
                }}
                transition={{ duration: reduce ? 0 : index === i ? 0.42 : 0.14, ease: 'easeOut' }}
              >
                <blockquote>“{quote}”</blockquote>
                <figcaption>
                  <span className="initials" aria-hidden>
                    {name
                      .split(' ')
                      .slice(0, 2)
                      .map((word) => word[0])
                      .join('')}
                  </span>
                  <div>
                    <strong>
                      {name} {sample && <span className="sample">Sample</span>}
                    </strong>
                    <p>{role}</p>
                  </div>
                </figcaption>
              </motion.figure>
            ))}
          </div>
          {count > 1 && (
            <div className="review-nav">
              <div className="review-steps">
                {recommendations.map(({ name }, i) => (
                  <button
                    key={name}
                    onClick={() => setIndex(i)}
                    aria-label={'Show recommendation from ' + name}
                    aria-pressed={index === i}
                  />
                ))}
              </div>
              <button
                className="circle-arrow"
                onClick={() => move(-1)}
                aria-label="Previous recommendation"
              >
                <ArrowLeft size={20} />
              </button>
              <button className="circle-arrow" onClick={() => move(1)} aria-label="Next recommendation">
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
