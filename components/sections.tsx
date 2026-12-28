'use client'

import { useContext, useEffect, useState } from 'react'
import { AmbientPaused } from './ambient'
import { ArrowUpRight, ArrowUp, Copy, Check, Pause, Play } from 'lucide-react'
import Mark from './mark'
import { profile } from '@/content/portfolio'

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

export function Contact({ toggleEffects }: { toggleEffects: () => void }) {
  const still = useContext(AmbientPaused)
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
      <div className="horizon" aria-hidden>
        <i className="loop" />
      </div>
      <div className="wrap">
        <div className="contact-copy">
          <p className="kicker" data-enter>
            10 <i /> Contact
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
          <button className="text-link effects" onClick={toggleEffects}>
            {still ? <Play size={14} /> : <Pause size={14} />}
            {still ? 'Resume ambient effects' : 'Pause ambient effects'}
          </button>
          <a href="#home" className="text-link">
            Back to top <ArrowUp size={15} />
          </a>
        </div>
      </div>
    </footer>
  )
}
