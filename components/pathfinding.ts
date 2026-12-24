export const columns = 21
export const rows = 13
export const start = 9 * columns + 1
export const goal = 3 * columns + 19
export type Algorithm = 'astar' | 'bfs'

export const initialWalls = new Set(
  [
    '..........#..........',
    '..###.....#...#####..',
    '......#...#..........',
    '.##...#...####..#....',
    '....#.#.........#.##.',
    '....#.#####.#####....',
    '..#.#.....#.....#....',
    '..#.###...#..#..#.#..',
    '....#...#....#....#..',
    '....#...###..####.#..',
    '.####.#...........#..',
    '......#....####......',
    '......#..............',
  ]
    .join('')
    .split('')
    .flatMap((tile, i) => (tile === '#' ? [i] : [])),
)

function neighbors(i: number, step = 1) {
  const cells = []
  if (i % columns < columns - step) cells.push(i + step)
  if (i >= columns * step) cells.push(i - columns * step)
  if (i < columns * (rows - step)) cells.push(i + columns * step)
  if (i % columns >= step) cells.push(i - step)
  return cells
}

function distance(i: number) {
  const dx = Math.abs((i % columns) - (goal % columns))
  const dy = Math.abs(Math.floor(i / columns) - Math.floor(goal / columns))
  return dx + dy
}

// Unit steps make a FIFO queue sufficient for BFS. A* chooses the smallest
// known cost plus Manhattan distance, keeping insertion order for ties.
export function search(walls: ReadonlySet<number>, algorithm: Algorithm) {
  const visited: number[] = []
  const path: number[] = []
  const frontier = new Set([start])
  const cost = new Map([[start, 0]])
  const parent = new Map<number, number>()
  while (frontier.size) {
    let current = frontier.values().next().value!
    if (algorithm === 'astar') {
      let best = Infinity
      for (const cell of frontier) {
        const score = cost.get(cell)! + distance(cell)
        if (score < best) {
          current = cell
          best = score
        }
      }
    }
    frontier.delete(current)
    visited.push(current)
    if (current === goal) {
      for (let i = goal; i !== start; i = parent.get(i)!) path.push(i)
      path.push(start)
      path.reverse()
      break
    }
    const nextCost = cost.get(current)! + 1
    for (const next of neighbors(current)) {
      if (walls.has(next) || (cost.get(next) ?? Infinity) <= nextCost) continue
      cost.set(next, nextCost)
      parent.set(next, current)
      frontier.add(next)
    }
  }
  return { visited, path }
}

// Carve a connected maze between odd-numbered cells, then open a few
// shortcuts so that the two searches can choose different routes.
export function newMaze() {
  const walls = new Set(Array.from({ length: columns * rows }, (_, i) => i))
  const stack = [start]
  walls.delete(start)
  while (stack.length) {
    const current = stack[stack.length - 1]
    const options = neighbors(current, 2).filter((n) => walls.has(n))
    if (!options.length) {
      stack.pop()
      continue
    }
    const next = options[Math.floor(Math.random() * options.length)]
    walls.delete((current + next) / 2)
    walls.delete(next)
    stack.push(next)
  }
  for (const i of walls) {
    if (neighbors(i).length === 4 && Math.random() < 0.25) walls.delete(i)
  }
  return walls
}
