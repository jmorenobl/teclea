// The data the server use cases take and give back. A use case never throws for a
// domain error: it answers { ok: false, code } with the scenario's code.
import type { Rejection } from '../game/rejection.ts'
import type { CharTally } from '../game/tally.ts'

/** A use case's answer: its value, or the domain code of why it could not be done. */
export type Outcome<Value, Code extends string> = { readonly ok: true; readonly value: Value } | Rejection<Code>

/** Codes any use case that reads a family can answer. */
export type ReadCode = 'SIN_SESION' | 'PERFIL_NO_ENCONTRADO'

export type CreateProfileCode =
  | 'SIN_SESION'
  | 'SIN_CONSENTIMIENTO'
  | 'ALIAS_VACIO'
  | 'ALIAS_LARGO'
  | 'ALIAS_REPETIDO'
  | 'AVATAR_DESCONOCIDO'
  | 'LIMITE_PERFILES'

export type FinishGameCode = ReadCode | 'NIVEL_DESCONOCIDO' | 'NIVEL_CERRADO' | 'PARTIDA_VACIA'

/** A child's profile: only its alias and avatar describe the child. */
export interface Profile {
  readonly id: string
  readonly alias: string
  /** One of the fixed set of avatars, such as "zorro". */
  readonly avatar: string
  /** Minutes a day the profile may play, or null when it has no limit. */
  readonly dailyLimitMinutes: number | null
}

export interface NewProfile {
  readonly alias: string
  readonly avatar: string
  /** Version of the consent text the adult accepted, or null when they did not consent. */
  readonly consentVersion: string | null
}

/** The consent an adult gave to create a profile. */
interface Consent {
  readonly profileId: string
  /** Auth user id of the adult who gave it. */
  readonly givenBy: string
  readonly textVersion: string
  /** ISO instant. */
  readonly givenAt: string
}

/** A finished game, as the game reports it. */
export interface GamePlay {
  readonly level: string
  readonly hits: number
  readonly keystrokes: number
  readonly seconds: number
  /** Hits and misses per character in this game. */
  readonly tallies: readonly CharTally[]
  /** The player's local day, YYYY-MM-DD. */
  readonly playedOn: string
  /** ISO instant the game ended. */
  readonly playedAt: string
}

export interface GameSaved {
  readonly accuracy: number
  readonly stars: number
  readonly passed: boolean
}

/** A stored game of a profile. */
interface FamilyGame {
  readonly profileId: string
  readonly level: string
  readonly hits: number
  readonly keystrokes: number
  readonly seconds: number
  readonly playedOn: string
  readonly playedAt: string
}

/** Everything stored about a family, for the adult to download. */
export interface FamilyData {
  readonly profiles: readonly Profile[]
  readonly games: readonly FamilyGame[]
  readonly consents: readonly Consent[]
}

interface LevelBest {
  readonly level: string
  readonly stars: number
}

export interface ProfileProgress {
  /** Levels open, in game order. */
  readonly open: readonly string[]
  /** Best star count of each level played. */
  readonly best: readonly LevelBest[]
}

export interface DayRange {
  /** First day, YYYY-MM-DD. */
  readonly from: string
  /** Last day, YYYY-MM-DD, included. */
  readonly to: string
}

export interface DayMinutes {
  readonly date: string
  readonly minutes: number
}

export interface WeekStats {
  /** The week's Monday, YYYY-MM-DD. */
  readonly week: string
  /** Integer percentage, rounded down. */
  readonly accuracy: number
  /** Words per minute, rounded down. */
  readonly wpm: number
}
