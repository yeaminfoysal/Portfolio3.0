import { useId } from 'react'
import { markOutlines } from './geometry'

const letters = markOutlines.map((points) => 'M' + points.join('L') + 'Z')

export default function Mark({ width = 54 }: { width?: number }) {
  const id = useId()
  return (
    <svg
      className="yf-mark"
      width={width}
      height={Math.round((width * 2) / 3)}
      viewBox="0 0 66 44"
      aria-hidden="true"
    >
      <defs>
        <clipPath id={id + '-cut'}>
          <path d={letters.join(' ')} />
        </clipPath>
        <linearGradient id={id + '-light'}>
          <stop stopColor="#4584ff" stopOpacity="0" />
          <stop offset=".3" stopColor="#2767ff" />
          <stop offset=".55" stopColor="#9aeaff" />
          <stop offset=".7" stopColor="#fff" />
          <stop offset="1" stopColor="#3b70ff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g fill="currentColor">
        {letters.map((d) => (
          <path key={d} className="mark-fill" d={d} />
        ))}
      </g>
      <g stroke="#87d4ff" strokeWidth="1.35" fill="none" strokeLinejoin="round">
        {letters.map((d) => (
          <path
            key={d}
            className="mark-pen"
            d={d}
            pathLength="1"
            strokeDasharray="1"
            strokeDashoffset="1"
          />
        ))}
      </g>
      <g clipPath={'url(#' + id + '-cut)'}>
        <path className="mark-light" d="M-40 0H-8L-20 44H-52Z" fill={'url(#' + id + '-light)'} />
      </g>
    </svg>
  )
}
