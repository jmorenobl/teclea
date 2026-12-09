'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { computeResult, computeSpeed, isLevelPassed } from '../game/index.ts'
import type { Messages } from '../i18n/messages.ts'
import { FINGERS, nextStrokes } from './fingers.ts'
import { Hands, Keyboard } from './Keyboard.tsx'
import { Runner } from './Runner.tsx'
import { useSound, type Sound } from './sound.ts'
import { useTyping, type Press, type Tallies, type Typing } from './use-typing.ts'

type GameText = Messages['game']

/** What a finished game sends to be saved. */
export interface Outcome {
  readonly hits: number
  readonly keystrokes: number
  readonly seconds: number
  readonly passed: boolean
  readonly stars: number
  readonly tallies: Tallies
}

interface GameProps {
  readonly title: string
  readonly text: string
  readonly tallies: Tallies
  readonly speedTarget: number | null
  readonly t: GameText
  readonly mapHref: string
  readonly nextHref?: string
  readonly onFinish?: (outcome: Outcome) => Promise<void>
}

function outcomeOf(state: Typing, seconds: number, speedTarget: number | null): Outcome {
  const result = computeResult(state.hits, state.keystrokes)
  const passed = isLevelPassed({ speedTarget }, { hits: state.hits, keystrokes: state.keystrokes, seconds })
  const stars = result.ok && passed ? result.stars : 0
  return { hits: state.hits, keystrokes: state.keystrokes, seconds, passed, stars, tallies: state.tallies }
}

/** Sound cues for what the last key press did. */
function useCues(state: Typing, sound: Sound | null) {
  const previous = useRef(state)
  useEffect(() => {
    const before = previous.current
    previous.current = state
    if (sound === null || state.keystrokes <= before.keystrokes) return
    if (state.hits === before.hits) sound.play('miss')
    else if (state.turbo && !before.turbo) sound.play('turbo')
    else sound.play('hit')
  }, [state, sound])
}

/**
 * Keys the browser would otherwise act on while playing: Space scrolls, ' and / open quick
 * find in Firefox. Tab is left alone (no keyboard trap) and so is Dead (the accent must compose).
 */
const KEEP_FROM_BROWSER = new Set([' ', "'", '/', 'Backspace'])

export function Game(props: GameProps) {
  const { tallies, speedTarget, t } = props
  // The text the game started with: a new render of the page never changes it under the player.
  const [text] = useState(props.text)
  const typing = useTyping(text, tallies)
  const { state } = typing
  const [sound, setSoundOn] = useSound()
  useCues(state, sound)
  return (
    <div className="game stack">
      <div className="row game-head">
        <h1>{props.title}</h1>
        <button type="button" className="button secondary" aria-pressed={sound !== null} onClick={() => { setSoundOn(sound === null) }}>
          {sound === null ? t.soundOff : t.soundOn}
        </button>
      </div>
      <Runner progress={state.position / Array.from(text).length} turbo={state.turbo} />
      <TextLine text={text} position={state.position} t={t} />
      {typing.capsLock && !state.finished && (
        <p className="notice warn" role="alert">
          {t.capsLock}
        </p>
      )}
      {state.turbo && !state.finished && <p className="turbo-badge">{t.turbo}</p>}
      {state.finished ? (
        <Result {...props} outcome={outcomeOf(state, typing.seconds, speedTarget)} sound={sound} onRetry={typing.reset} />
      ) : (
        <PlayArea text={text} position={state.position} t={t} onPress={typing.press} />
      )}
    </div>
  )
}

/** Where the keys are typed: it takes the focus, and shows the keyboard and the hands for the next character. */
function PlayArea({ text, position, t, onPress }: { text: string; position: number; t: GameText; onPress: (press: Press, at: number) => void }) {
  const area = useRef<HTMLElement>(null)
  useEffect(() => {
    area.current?.focus()
  }, [])
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey) return
    if (KEEP_FROM_BROWSER.has(event.key)) event.preventDefault()
    onPress({ key: event.key, capsLock: event.getModifierState('CapsLock') }, event.timeStamp)
  }
  const next = nextStrokes(Array.from(text)[position])
  return (
    <section ref={area} className="play-area stack" tabIndex={0} aria-label={t.area} onKeyDown={onKeyDown}>
      <p className="muted play-hint">{t.clickToPlay}</p>
      <Keyboard fingers={FINGERS} next={next.codes} />
      <Hands next={next.fingers} labels={{ left: t.leftHand, right: t.rightHand }} />
    </section>
  )
}

function TextLine({ text, position, t }: { text: string; position: number; t: GameText }) {
  const chars = Array.from(text)
  const current = chars[position]
  return (
    <p className="text-line" aria-live="off">
      <span className="done">{chars.slice(0, position).join('')}</span>
      {current !== undefined && (
        <mark className="current" aria-label={`${t.next}: ${current === ' ' ? t.space : current}`}>
          {current === ' ' ? '␣' : current}
        </mark>
      )}
      <span className="todo">{chars.slice(position + 1).join('')}</span>
    </p>
  )
}

interface ResultProps extends GameProps {
  readonly outcome: Outcome
  readonly sound: Sound | null
  readonly onRetry: () => void
}

function Result({ outcome, sound, onRetry, onFinish, t, mapHref, nextHref }: ResultProps) {
  const sent = useRef(false)
  useEffect(() => {
    if (sent.current) return
    sent.current = true
    sound?.play(outcome.passed ? 'win' : 'retry')
    void onFinish?.(outcome)
  }, [outcome, sound, onFinish])

  const result = computeResult(outcome.hits, outcome.keystrokes)
  const accuracy = result.ok ? result.accuracy : 0
  return (
    <section className="card stack result" aria-live="polite">
      <h2>{outcome.passed ? t.passed : t.retry}</h2>
      <p className="stars" aria-label={`${String(outcome.stars)} ${t.stars}`}>
        {'★'.repeat(outcome.stars)}
        <span className="stars-empty">{'☆'.repeat(3 - outcome.stars)}</span>
      </p>
      <dl className="row figures">
        <div>
          <dt>{t.accuracy}</dt>
          <dd>{accuracy} %</dd>
        </div>
        <div>
          <dt>{t.speed}</dt>
          <dd>
            {computeSpeed(outcome.hits, outcome.seconds)} {t.wpm}
          </dd>
        </div>
      </dl>
      <div className="row">
        {outcome.passed && nextHref !== undefined && (
          <Link className="button big" href={nextHref}>
            {t.nextLevel}
          </Link>
        )}
        <button type="button" className={outcome.passed ? 'button secondary' : 'button big'} onClick={onRetry} autoFocus={!outcome.passed}>
          {t.playAgain}
        </button>
        <Link className="button secondary" href={mapHref}>
          {t.toMap}
        </Link>
      </div>
    </section>
  )
}
