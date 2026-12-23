'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import {
  ArrowUpRight,
  ArrowUp,
  Download,
  Layers,
  Globe2,
  CodeXml,
  Box,
  PencilRuler,
  Copy,
  Check,
  Sparkle,
} from 'lucide-react'
import { Tilt } from './motion'
import Mark from './mark'
import { projects, profile, services, experience, type Project } from '@/content/portfolio'

export function Heading({ index, label, title }: { index: string; label: string; title: string }) {
  return (
    <div className="section-head">
      <p className="kicker" data-enter>
        {index} <i />
        {label}
      </p>
      <h2>
        {title.split(' ').map((word, i, words) => (
          <span key={i} className="word-clip">
            <span className="reveal-word">
              {word}
              {i === words.length - 1 && <span>.</span>}
            </span>
            {i < words.length - 1 && ' '}
          </span>
        ))}
      </h2>
    </div>
  )
}

export function Projects({ open }: { open: (project: Project) => void }) {
  return (
    <section className="section wrap" id="projects" data-reveal>
      <Heading index="01" label="Projects" title="Selected work" />
      <div className="project-grid">
        {projects.map((p) => (
          <Tilt key={p.name} className="project">
            <button onClick={() => open(p)} aria-label={'View ' + p.name} className="project-link">
              <span className="project-image">
                <picture className="project-art">
                  {p.mobileCover && <source media="(max-width: 760px)" srcSet={p.mobileCover} />}
                  <Image width={1280} height={853} src={p.cover} alt={p.alt} />
                </picture>
                {p.concept && <span className="concept">Concept</span>}
              </span>
              <span className="project-info">
                <span>
                  <strong>{p.name}</strong>
                  <span>{p.category}</span>
                </span>
                <span className="circle-arrow">
                  <ArrowUpRight size={22} />
                </span>
              </span>
              <span className="tags">
                {p.tags.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </span>
            </button>
          </Tilt>
        ))}
      </div>
    </section>
  )
}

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
    <p className="inline-flex items-center gap-2">
      <Globe2 size={17} />
      {profile.location} {time}
    </p>
  )
}

export function About() {
  return (
    <>
      <section id="about" className="section wrap" data-reveal>
        <Heading index="03" label="About" title="A little about me" />
        <div className={profile.portrait ? 'bento with-portrait' : 'bento'}>
          {profile.portrait && (
            <Tilt className="portrait">
              <span className="halo" aria-hidden />
              <Image
                className="headshot"
                src={profile.portrait}
                width={840}
                height={1119}
                alt={'Portrait of ' + profile.name}
              />
              <Image className="photo-mark" src="/yf.svg" width={45} height={30} alt="" />
            </Tilt>
          )}
          <Tilt className="bio">
            <div>
              {!profile.portrait && (
                <div className="avatar">
                  <Image src="/yf.svg" width={46} height={30} alt="YF" />
                </div>
              )}
              <h3>{profile.name}</h3>
              <p className="muted">{profile.about}</p>
              <div className="flex flex-wrap items-center gap-5 mt-6">
                {profile.location && <Location />}
                {profile.availability && <span>{profile.availability}</span>}
                {profile.resume && (
                  <a href={profile.resume} className="text-link" download>
                    Download résumé <Download size={16} />
                  </a>
                )}
              </div>
            </div>
          </Tilt>
          <Tilt className="tools">
            <div>
              <h3>
                <Layers size={21} /> My toolkit
              </h3>
              <div className="tags">
                {profile.tools.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            </div>
          </Tilt>
          <Tilt className="now">
            <div>
              <h3>
                <Sparkle size={20} /> Right now
              </h3>
              <p className="muted">{profile.interests}</p>
            </div>
          </Tilt>
        </div>
      </section>
      <section id="services" className="section wrap" data-reveal>
        <Heading index="04" label="Expertise" title="What I do" />
        <svg className="circuit" viewBox="0 0 1200 54" preserveAspectRatio="none" aria-hidden>
          <defs>
            <path
              id="signal"
              d="M0 16H158L180 38H213L235 16H554L576 38H624L646 16H965L987 38H1020L1042 16H1200"
              pathLength="1"
            />
          </defs>
          <use href="#signal" />
          <use href="#signal" className="signal-line" />
          {[196, 600, 1004].map((x) => (
            <circle className="signal-node" key={x} cx={x} cy="38" r="5" />
          ))}
        </svg>
        <div className="services grid md:grid-cols-3 gap-5">
          {services.map((s, i) => {
            const Icon = [PencilRuler, CodeXml, Box][i] ?? Layers
            return (
              <Tilt key={s.name}>
                <div>
                  <Icon size={30} strokeWidth={1.5} />
                  <h3>{s.name}</h3>
                  <p className="muted">{s.text}</p>
                </div>
              </Tilt>
            )
          })}
        </div>
      </section>
      <section id="experience" className="section wrap history" data-reveal>
        <Heading index="05" label="Experience" title="My journey" />
        <div className="timeline">
          <div className="timeline-progress" />
          {experience.map((e) => (
            <article key={e.title} data-enter>
              <p className="date">
                {e.date}
                {e.sample && <span>Sample</span>}
              </p>
              <h3>{e.title}</h3>
              <p className="place">{e.place}</p>
              <p className="muted">{e.text}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}

export function Contact() {
  const [status, setStatus] = useState('')
  useEffect(() => {
    if (!status) return
    const timer = setTimeout(() => setStatus(''), 2500)
    return () => clearTimeout(timer)
  }, [status])
  async function copy() {
    try {
      await navigator.clipboard.writeText(profile.email)
      setStatus('Copied')
    } catch {
      setStatus('Select the address to copy')
    }
  }
  return (
    <footer id="contact" data-reveal>
      <div className="wrap">
        <div className="contact-copy">
          <p className="kicker" data-enter>
            06 <i /> Contact
          </p>
          <h2>
            Let’s build something <span>together.</span>
          </h2>
          <div className="contact-actions" data-enter>
            {profile.email && (
              <div className="email">
                <a href={'mailto:' + profile.email}>
                  {profile.email} <ArrowUpRight />
                </a>
                <button aria-label="Copy email address" onClick={copy}>
                  {status === 'Copied' ? <Check size={20} /> : <Copy size={20} />}
                </button>
                <small role="status">{status}</small>
              </div>
            )}
            {!profile.email && !profile.socials.length && (
              <p className="muted">Contact details coming soon.</p>
            )}
            {profile.socials.map((s) => (
              <a
                className="text-link"
                key={s.name}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {s.name} <ArrowUpRight size={16} />
              </a>
            ))}
          </div>
        </div>
        <div className="end flex items-center justify-between" data-enter>
          <div className="flex items-center gap-4">
            <a href="#home" aria-label="Return home">
              <Mark width={38} />
            </a>{' '}
            © {new Date().getFullYear()} {profile.name}
          </div>
          <a href="#home" className="text-link">
            Back to top <ArrowUp size={15} />
          </a>
        </div>
      </div>
    </footer>
  )
}
