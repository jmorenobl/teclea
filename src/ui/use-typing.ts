import { useCallback, useMemo, useState } from 'react'
import { typeKeys } from '../game/index.ts'

export type Tallies = Parameters<typeof typeKeys>[2]
export type Typing = ReturnType<typeof typeKeys>

export interface Press {
  readonly key: string
  readonly capsLock: boolean
}

interface Clock {
  readonly first: number
  readonly last: number
}

/** The game's state, replayed by the core from every key press; the clock runs from the first press. */
export function useTyping(text: string, tallies: Tallies) {
  const [presses, setPresses] = useState<readonly Press[]>([])
  const [clock, setClock] = useState<Clock | null>(null)
  const state = useMemo(() => typeKeys(text, presses, tallies), [text, presses, tallies])

  const press = useCallback((next: Press, at: number) => {
    setPresses((previous) => [...previous, next])
    setClock((previous) => ({ first: previous?.first ?? at, last: at }))
  }, [])

  const reset = useCallback(() => {
    setPresses([])
    setClock(null)
  }, [])

  const seconds = clock === null ? 0 : (clock.last - clock.first) / 1000
  const capsLock = presses.at(-1)?.capsLock ?? false
  return { state, press, reset, seconds, capsLock }
}
