import { profile, projects, thisSite } from '@/content/portfolio'

type Side = { tools: string[]; links: [tool: number, row: number][] }
export type Graph = { rows: string[]; sides: Side[] }

const entries = [...projects, thisSite]
const tags = Object.fromEntries(entries.map((entry) => [entry.name, entry.tags]))
const tools = [...new Set([...profile.tools, ...entries.flatMap((entry) => entry.tags)])]

// Place each technology level with the projects that use it, alternating between the two sides.
function arrange(around: string[]) {
  const middle = Math.floor(around.length / 2)
  const rows = thisSite.tags.length ? around.toSpliced(middle, 0, thisSite.name) : around
  const rowsUsing = (tool: string) =>
    rows.flatMap((project, row) => (tags[project].includes(tool) ? [row] : []))
  const sorted = tools
    .map((name) => {
      const used = rowsUsing(name)
      return { name, level: used.length ? used.reduce((a, b) => a + b) / used.length : rows.length }
    })
    .sort((a, b) => a.level - b.level)

  // Every crossing costs one. The height of the lines only settles ties.
  let cost = 0
  const sides = [0, 1].map((side): Side => {
    const names = sorted.filter((_, i) => i % 2 === side).map(({ name }) => name)
    const links = names.flatMap((name, tool) => rowsUsing(name).map((row): [number, number] => [tool, row]))
    links.forEach(([tool, row], i) => {
      cost += Math.abs((tool + 0.5) / names.length - (row + 0.5) / rows.length) / 100
      for (const [otherTool, otherRow] of links.slice(0, i)) {
        if ((tool - otherTool) * (row - otherRow) < 0) cost++
      }
    })
    return { tools: names, links }
  })
  return { around, cost, graph: { rows, sides } }
}

// Swap projects until no swap leaves fewer lines crossing. This runs once, at build time.
export function buildGraph(): Graph {
  let best = arrange(projects.map(({ name }) => name))
  for (let improved = true; improved; ) {
    improved = false
    for (let a = 0; a < projects.length; a++) {
      for (let b = 0; b < a; b++) {
        const around = [...best.around]
        around[a] = best.around[b]
        around[b] = best.around[a]
        const next = arrange(around)
        if (next.cost < best.cost) {
          best = next
          improved = true
        }
      }
    }
  }
  return best.graph
}
