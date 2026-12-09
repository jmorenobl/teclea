/**
 * The provisional character and its track: a round key with eyes that runs to the flag as
 * the text is typed, faster in turbo. Placeholder until the player chooses the world and
 * the character (see docs/pendientes.md).
 */
export function Runner({ progress, turbo }: { progress: number; turbo: boolean }) {
  const clamped = Math.min(1, Math.max(0, progress))
  const x = 40 + clamped * 520
  return (
    <svg className={`runner${turbo ? ' turbo' : ''}`} viewBox="0 0 640 120" aria-hidden="true" focusable="false">
      <line className="track" x1="20" y1="100" x2="620" y2="100" />
      <g className="flag" transform="translate(590 40)">
        <line x1="0" y1="0" x2="0" y2="60" />
        <path d="M0 0 L30 10 L0 20 Z" />
      </g>
      <g className="hero" style={{ transform: `translateX(${String(x)}px)` }}>
        {turbo && (
          <g className="speed-lines">
            <line x1="-52" y1="60" x2="-30" y2="60" />
            <line x1="-58" y1="74" x2="-32" y2="74" />
            <line x1="-50" y1="88" x2="-30" y2="88" />
          </g>
        )}
        <rect x="-26" y="48" width="52" height="50" rx="12" />
        <circle className="eye" cx="-9" cy="68" r="5" />
        <circle className="eye" cx="9" cy="68" r="5" />
        <path className="smile" d="M-9 82 Q0 90 9 82" />
      </g>
    </svg>
  )
}
