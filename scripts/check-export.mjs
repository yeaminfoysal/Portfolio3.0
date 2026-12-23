import { rmSync } from 'node:fs'

// Next copies the entire public directory. Ship just the optimized WebP
// version of the profile photo and leave source files in the workspace.
for (const name of ['Portrait.jpg', 'Portrait.png', 'portrait-preview.webp']) {
  rmSync(new URL('../out/' + name, import.meta.url), { force: true })
}
