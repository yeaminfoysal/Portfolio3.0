import { flushSync } from 'react-dom'
import type { Project } from '@/content/portfolio'

export const canMorph = () =>
  'startViewTransition' in document && !matchMedia('(prefers-reduced-motion: reduce)').matches

let latest: ViewTransition | undefined

// Let the browser animate everything that moves between two states of the page. The kind decides in
// CSS which elements take part. A mark singles out one more, before and after the change.
export function morph(kind: 'glide' | 'case', change: () => void, mark = () => {}) {
  if (!canMorph()) return change()
  const root = document.documentElement
  root.dataset.morph = kind
  mark()
  const transition = document.startViewTransition(() => {
    flushSync(change)
    mark()
  })
  latest = transition
  // A newer change skips the animation of the one before it.
  transition.ready.catch(() => {})
  transition.finished.finally(() => {
    if (latest === transition) delete root.dataset.morph
  })
}

// Open or close a case study. If its cover is in view on the page, that one grows into the study and
// shrinks back to its place. All measuring happens before the change, while the layout is still valid.
export function morphCase({ name }: Project, change: () => void) {
  const study = document.querySelector('.case')
  const covers = [...document.querySelectorAll<HTMLElement>('[data-cover]')]
  const cover = covers.find((el) => {
    if (el.dataset.cover !== name || study?.contains(el)) return false
    const { top, bottom, width } = el.getBoundingClientRect()
    return width > 0 && bottom > 0 && top < innerHeight
  })
  const readOn = study && study.scrollTop > study.clientHeight / 3
  morph('case', change, () => {
    document.querySelector('[data-grows]')?.removeAttribute('data-grows')
    const shown = document.querySelector('.case [data-cover]') ?? cover
    if (cover && !readOn) shown?.setAttribute('data-grows', '')
  })
}
