import { KEYBOARD_WIDTH, ROWS, SPACE_OFFSET, type KeyCap } from './keyboard-layout.ts'

/** I1 to I5 the left hand, D1 to D5 the right one; 1 is the thumb and 5 the little finger. */
export type FingerName = `${'I' | 'D'}${1 | 2 | 3 | 4 | 5}`

const UNIT = 60
const GAP = 6
const ROW_HEIGHT = UNIT

function fingerClass(finger: FingerName | undefined): string {
  return finger === undefined ? 'key-none' : `key-f${finger.slice(1)}`
}

interface PlacedKey {
  readonly cap: KeyCap
  readonly x: number
  readonly y: number
}

function placeKeys(): PlacedKey[] {
  return ROWS.flatMap((row, rowIndex) => {
    let x = rowIndex === ROWS.length - 1 ? SPACE_OFFSET : 0
    return row.map((cap) => {
      const placed = { cap, x, y: rowIndex }
      x += cap.width
      return placed
    })
  })
}

const PLACED = placeKeys()

/**
 * The on-screen keyboard: each key in its finger's colour and with its finger's name
 * (colour is never the only cue). The keys of the next character are marked.
 */
export function Keyboard({ fingers, next }: { fingers: ReadonlyMap<string, FingerName>; next: ReadonlySet<string> }) {
  const width = KEYBOARD_WIDTH * UNIT
  const height = ROWS.length * ROW_HEIGHT
  return (
    <svg className="keyboard" viewBox={`0 0 ${String(width)} ${String(height)}`} aria-hidden="true" focusable="false">
      {PLACED.map(({ cap, x, y }, index) => {
        const finger = fingers.get(cap.code)
        const marked = next.has(cap.code)
        return (
          <g key={`${cap.code}-${String(index)}`} className={`key ${fingerClass(finger)}${marked ? ' key-next' : ''}`} data-code={cap.code}>
            <rect x={x * UNIT + GAP / 2} y={y * ROW_HEIGHT + GAP / 2} width={cap.width * UNIT - GAP} height={ROW_HEIGHT - GAP} rx={8} />
            <text className="key-label" x={x * UNIT + 14} y={y * ROW_HEIGHT + 30}>
              {cap.label}
            </text>
            {finger !== undefined && (
              <text className="key-finger" x={(x + cap.width) * UNIT - 10} y={(y + 1) * ROW_HEIGHT - 12} textAnchor="end">
                {finger}
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )
}

/** The two hands with their fingers named; the finger of the next keystroke is marked. */
export function Hands({ next, labels }: { next: ReadonlySet<FingerName>; labels: { left: string; right: string } }) {
  const hand = (side: 'I' | 'D', label: string) => {
    const order = side === 'I' ? [5, 4, 3, 2, 1] : [1, 2, 3, 4, 5]
    return (
      <div className="hand">
        <span className="hand-label">{label}</span>
        <ol className="fingers">
          {order.map((number) => {
            const finger = `${side}${String(number)}` as FingerName
            return (
              <li key={finger} className={`finger key-f${String(number)}${next.has(finger) ? ' key-next' : ''}`}>
                {finger}
              </li>
            )
          })}
        </ol>
      </div>
    )
  }
  return (
    <div className="hands" aria-hidden="true">
      {hand('I', labels.left)}
      {hand('D', labels.right)}
    </div>
  )
}
