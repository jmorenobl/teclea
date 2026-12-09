import { useSyncExternalStore } from 'react'

/**
 * Short tones with Web Audio: no audio files to download. The player can turn sound off;
 * the choice is kept in this browser only (localStorage), never sent anywhere.
 */

export type Cue = 'hit' | 'miss' | 'turbo' | 'win' | 'retry'

const STORAGE_KEY = 'teclea.sound'

/** Notes of each cue: frequency in Hz and duration in seconds, played one after another. */
const CUES: Readonly<Record<Cue, readonly (readonly [number, number])[]>> = {
  hit: [[660, 0.05]],
  miss: [[196, 0.12]],
  turbo: [[523, 0.07], [784, 0.09]],
  win: [[523, 0.12], [659, 0.12], [784, 0.12], [1047, 0.25]],
  retry: [[440, 0.12], [392, 0.18]],
}


/** Plays cues on one AudioContext, created on first use (browsers need a key press first). */
export class Sound {
  private context: AudioContext | undefined

  play(cue: Cue): void {
    this.context ??= new AudioContext()
    const context = this.context
    let start = context.currentTime
    for (const [frequency, duration] of CUES[cue]) {
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.type = cue === 'miss' ? 'triangle' : 'sine'
      oscillator.frequency.value = frequency
      gain.gain.setValueAtTime(0.12, start)
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration)
      oscillator.connect(gain).connect(context.destination)
      oscillator.start(start)
      oscillator.stop(start + duration)
      start += duration
    }
  }
}

const SOUND = new Sound()
const listeners = new Set<() => void>()

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  window.addEventListener('storage', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

/** The player's sound, or null when it is off; and how to switch it. Off while rendering on the server. */
export function useSound(): [Sound | null, (on: boolean) => void] {
  const on = useSyncExternalStore(subscribe, () => localStorage.getItem(STORAGE_KEY) !== 'off', () => false)
  const set = (next: boolean) => {
    localStorage.setItem(STORAGE_KEY, next ? 'on' : 'off')
    for (const listener of listeners) listener()
  }
  return [on ? SOUND : null, set]
}
