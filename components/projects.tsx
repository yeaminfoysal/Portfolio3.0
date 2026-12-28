'use client'

import { useState, type CSSProperties } from 'react'
import Image from 'next/image'
import { ArrowUpRight, Globe2, LayoutGrid, PanelsTopLeft, ShoppingBag } from 'lucide-react'
import { projects, type Project } from '@/content/portfolio'
import { Branches } from './diagrams'
import { Tilt } from './motion'
import { Heading } from './sections'
import { TechnologyIcon } from './technology'

const categories = {
  All: LayoutGrid,
  'Web apps': PanelsTopLeft,
  'E-commerce': ShoppingBag,
  Websites: Globe2,
}
type Filter = 'All' | Project['group']
const filters: Filter[] = ['All', ...new Set(projects.map((p) => p.group))]

export function ProjectCover({ project, alt = project.alt }: { project: Project; alt?: string }) {
  return (
    <picture className="project-art">
      {project.mobileCover && <source media="(max-width: 760px)" srcSet={project.mobileCover} />}
      <Image width={1200} height={720} src={project.cover} alt={alt} />
    </picture>
  )
}

export function ProjectTags({ tags }: Pick<Project, 'tags'>) {
  return (
    <div className="tags project-tags">
      {tags.map((tag) => (
        <span key={tag}>
          <TechnologyIcon name={tag} />
          {tag}
        </span>
      ))}
    </div>
  )
}

export default function Projects({ open }: { open: (project: Project) => void }) {
  const [filter, setFilter] = useState<Filter>('All')
  const visible = projects.filter((project) => filter === 'All' || project.group === filter)

  return (
    <section className="section wrap" id="projects" data-reveal>
      <div className="project-heading">
        <Heading index="02" label="Selected work" title="Web projects" />
        <div data-enter>
          <Branches />
        </div>
      </div>
      <div className="project-toolbar" data-enter>
        <div className="project-filters" role="group" aria-label="Filter projects">
          {filters.map((name) => {
            const Icon = categories[name]
            return (
              <button
                key={name}
                aria-pressed={filter === name}
                onClick={() => setFilter(name)}
              >
                <Icon size={16} aria-hidden />
                {name}
              </button>
            )
          })}
        </div>
        <span role="status" aria-atomic="true">
          {String(visible.length).padStart(2, '0')} {visible.length === 1 ? 'project' : 'projects'}
        </span>
      </div>
      <div className="project-grid" data-enter>
        {visible.map((p) => (
          <Tilt key={p.name} className="project" reveal={false}>
            <article style={{ '--tone': p.color } as CSSProperties}>
              <div className="project-image">
                <ProjectCover project={p} />
              </div>
              <div className="project-info">
                <div className="project-meta">
                  {p.category}
                  {p.concept && <span>Concept</span>}
                </div>
                <h3>
                  <button onClick={() => open(p)} aria-haspopup="dialog">
                    <span className="sr-only">View </span>
                    {p.name}
                  </button>
                  <span className="circle-arrow loop" aria-hidden>
                    <ArrowUpRight size={22} />
                  </span>
                </h3>
                <p>{p.summary}</p>
                <ProjectTags tags={p.tags} />
              </div>
            </article>
          </Tilt>
        ))}
      </div>
    </section>
  )
}
