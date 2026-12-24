import { BriefcaseBusiness, GraduationCap } from 'lucide-react'
import { experience, education } from '@/content/portfolio'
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
      <Heading index="07" label="Experience" title="Work & education" />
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
