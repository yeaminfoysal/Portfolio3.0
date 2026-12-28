import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import Portfolio from '@/components/portfolio'
import CodeLab from '@/components/code-lab'
import { buildGraph } from '@/components/tech-graph'
import { sketches } from '@/sketches'

export default async function Home() {
  // Embed the exact drawing functions at build time, before the bundler minifies them.
  const read = async (...path: string[]) => {
    const source = await readFile(join(process.cwd(), ...path), 'utf8')
    return source.trim().replace(/\r\n/g, '\n')
  }
  const sources = await Promise.all(
    sketches.map(async ({ id }) => (await read('sketches', id + '.js')).replace(/^export /, '')),
  )
  const portrait = await read('components', 'code-portrait.ts')

  return (
    <Portfolio graph={buildGraph()} portrait={portrait}>
      <CodeLab sources={sources} />
    </Portfolio>
  )
}
