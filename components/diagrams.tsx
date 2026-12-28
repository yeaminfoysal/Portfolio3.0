export function Branches() {
  const paths = [
    'M2 54H379',
    'M46 54C78 54 70 14 101 14H197C230 14 221 54 254 54',
    'M125 54C158 54 148 90 181 90H281C314 90 304 54 339 54',
  ]
  return (
    <svg viewBox="0 0 382 104" className="branches" aria-hidden fill="none">
      {paths.map((d, i) => (
        <g key={d} stroke={['#598aff', '#66e7fa', '#ab92ff'][i]}>
          <path d={d} strokeWidth="1.5" opacity=".44" />
          <path className="packet loop" d={d} pathLength="100" strokeWidth="2" />
        </g>
      ))}
      {[
        [8, 54],
        [46, 54],
        [101, 14],
        [154, 14],
        [197, 14],
        [125, 54],
        [215, 54],
        [254, 54],
        [181, 90],
        [231, 90],
        [281, 90],
        [339, 54],
        [374, 54],
      ].map(([cx, cy], i) => (
        <g key={cx} transform={'translate(' + cx + ' ' + cy + ')'}>
          <circle
            r="5"
            stroke={cy === 90 ? '#ac95fe' : cy === 14 ? '#66e7fa' : '#76adff'}
            strokeWidth="1.8"
            fill="#091332"
          />
          <circle
            className="commit loop"
            r="3"
            fill="#d6f5ff"
            style={{ animationDelay: -6 + i * 0.43 + 's' }}
          />
        </g>
      ))}
    </svg>
  )
}
