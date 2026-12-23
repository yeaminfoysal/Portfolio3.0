import { wave } from './wave'
import { helix } from './helix'
import { bloom } from './bloom'

export const sketches = [
  {
    id: 'wave',
    name: 'Wave',
    point: wave,
    description: 'Overlapping sine waves flowing through a ribbon of light',
  },
  {
    id: 'helix',
    name: 'Helix',
    point: helix,
    description: 'A twisted helix of cyan and violet strands',
  },
  {
    id: 'bloom',
    name: 'Bloom',
    point: bloom,
    description: 'Nested flower petals drawn with polar coordinates',
  },
]
