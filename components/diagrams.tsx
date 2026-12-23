// Decorative diagrams for the section headers and service cards.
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

export function Sketch({ index }: { index: number }) {
  return (
    <svg className="sketch-icon" viewBox="0 0 138 80" fill="none" stroke="currentColor" aria-hidden>
      {index === 0 ? (
        <>
          <path d="M18 57V12M120 24V68" strokeDasharray="3 3" />
          <path d="M18 57C18 12 120 68 120 24" strokeWidth="2" />
          <path
            d="M18 57C18 12 120 68 120 24"
            stroke="#d0fbff"
            strokeWidth="3"
            pathLength="100"
            className="packet loop"
          />
          <circle cx="18" cy="12" r="3" fill="#70b2ff" />
          <circle cx="120" cy="68" r="3" fill="#70b2ff" />
          <path d="M14 53h8v8h-8zM116 20h8v8h-8z" stroke="#c7e5ff" fill="#234bbd" />
          <path className="pen-cursor loop" d="M0 0 6 22 10 12 20 7Z" stroke="#e0f6ff" fill="#619eff" />
        </>
      ) : index === 1 ? (
        <g strokeWidth="4" strokeLinecap="round">
          <path d="M12 14H33M41 14H56M22 31H43M22 48H38M12 65H24" stroke="#8c92ff" />
          <path
            d="M67 14H115M53 31H76M87 31H126M49 48H87"
            pathLength="100"
            className="typing-lines loop"
          />
          <path d="M36 60V70" stroke="#c4ecff" className="terminal-cursor loop" />
        </g>
      ) : (
        <g strokeLinejoin="round">
          {[0, 1, 2].map((i) => (
            <g transform={'translate(69 ' + (54 - 15 * i) + ')'} key={i}>
              <path
                className="plane loop"
                d="M-46 0 0-18 46 0 0 18Z"
                fill="#153989"
                fillOpacity=".64"
                strokeWidth="1.5"
              />
            </g>
          ))}
        </g>
      )}
    </svg>
  )
}
