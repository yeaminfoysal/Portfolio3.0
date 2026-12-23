import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import Portfolio from '@/components/portfolio'
import CodeLab from '@/components/code-lab'
import { sketches } from '@/sketches'

export default async function Home() {
  // Embed the exact drawing functions at build time, before the bundler minifies them.
  const sources = await Promise.all(
    sketches.map(async ({ id }) => {
      const source = await readFile(join(process.cwd(), 'sketches', id + '.js'), 'utf8')
      return source
        .trim()
        .replace(/\r\n/g, '\n')
        .replace(/^export /, '')
    }),
  )

  return (
    <Portfolio>
      <CodeLab sources={sources} />
    </Portfolio>
  )
}
