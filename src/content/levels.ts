/**
 * The levels of worlds 1 to 3, as data: the keys each one adds, its words and how many
 * words a game has. The ids are the game core's ("1-1" … "6-jefe"). Words use only the
 * keys open so far: the spec checks it.
 *
 * Provisional content (see docs/pendientes.md): words for 4.º de primaria, to be tried
 * with the real player. Worlds 4 to 6 are still to be written.
 */

type Stage = '1' | '2' | '3' | 'jefe'

export interface Level {
  readonly id: string
  readonly world: number
  readonly stage: Stage
  /** The characters this level adds to the ones open before it. */
  readonly newKeys: string
  readonly words: readonly string[]
  /** Words in one game. */
  readonly count: number
  /** Words per minute the level asks for; null in worlds 1 to 4. */
  readonly speedTarget: number | null
}

const GAME = 12
const BOSS = 16

export const LEVELS: readonly Level[] = [
  {
    id: '1-1', world: 1, stage: '1', newKeys: 'asdfg ', count: GAME, speedTarget: null,
    words: ['gas', 'gasa', 'gasas', 'asa', 'asas', 'saga', 'sagas', 'das'],
  },
  {
    id: '1-2', world: 1, stage: '2', newKeys: 'hjklñ', count: GAME, speedTarget: null,
    words: ['sala', 'hada', 'falda', 'gala', 'daña', 'ñaña', 'alas', 'salsa', 'faja', 'gafas', 'halla', 'saga', 'alga', 'hadas', 'jaja'],
  },
  {
    id: '1-3', world: 1, stage: '3', newKeys: '', count: GAME, speedTarget: null,
    words: ['faldas', 'fallas', 'salsas', 'alfalfa', 'llagas', 'hallas', 'dagas', 'salas', 'galas', 'algas', 'fajas', 'llaga', 'daga', 'gasa'],
  },
  {
    id: '1-jefe', world: 1, stage: 'jefe', newKeys: '', count: BOSS, speedTarget: null,
    words: ['sala', 'hada', 'falda', 'ñaña', 'daña', 'alfalfa', 'salsas', 'gafas', 'halla', 'llagas', 'fallas', 'dagas', 'galas', 'jaja', 'alas', 'faja'],
  },
  {
    id: '2-1', world: 2, stage: '1', newKeys: 'qwert', count: GAME, speedTarget: null,
    words: ['tela', 'tarde', 'tres', 'fresa', 'rata', 'tarta', 'regla', 'letra', 'seda', 'red', 'fresas', 'dedal', 'trata', 'sale', 'tetera'],
  },
  {
    id: '2-2', world: 2, stage: '2', newKeys: 'yuiop', count: GAME, speedTarget: null,
    words: ['pelota', 'perro', 'lupa', 'sopa', 'tortuga', 'piso', 'isla', 'hoja', 'fruta', 'pato', 'pollo', 'payaso', 'oreja', 'playa', 'hielo', 'juego', 'ojo', 'pie'],
  },
  {
    id: '2-3', world: 2, stage: '3', newKeys: '', count: GAME, speedTarget: null,
    words: ['pelotas', 'tortugas', 'papelera', 'estrella', 'paraguas', 'ardilla', 'tijeras', 'guitarra', 'rodilla', 'pradera', 'galletas', 'tortilla', 'piruleta', 'regadera'],
  },
  {
    id: '2-jefe', world: 2, stage: 'jefe', newKeys: '', count: BOSS, speedTarget: null,
    words: ['sopa de letras', 'tarta de fresa', 'el gato salta', 'la pelota roja', 'dos patos', 'isla de piratas', 'guitarra', 'estrella', 'tortuga', 'paraguas', 'ardilla', 'payaso', 'galletas', 'hoja', 'juego', 'playa'],
  },
  {
    id: '3-1', world: 3, stage: '1', newKeys: 'zxcvb', count: GAME, speedTarget: null,
    words: ['zapato', 'vaca', 'caballo', 'cebolla', 'lobo', 'bota', 'cabra', 'taza', 'pez', 'boca', 'abeja', 'lavabo', 'taxi', 'boxeo', 'cabeza', 'brazo'],
  },
  {
    id: '3-2', world: 3, stage: '2', newKeys: 'nm,.-', count: GAME, speedTarget: null,
    words: ['mano', 'mesa', 'luna', 'camino', 'montaña', 'ventana', 'manzana', 'nube', 'nombre', 'invierno', 'mañana', 'campana', 'limonada', 'animal', 'camisa', 'tic-tac', 'zig-zag'],
  },
  {
    id: '3-3', world: 3, stage: '3', newKeys: '', count: GAME, speedTarget: null,
    words: ['hoy hace sol.', 'uno, dos, tres.', 'la luna sale de noche.', 'me gusta leer.', 'vamos al parque.', 'pan, leche y queso.', 'el reloj hace tic-tac.', 'mi gato duerme mucho.', 'la nube es blanca.', 'comemos manzanas.'],
  },
  {
    id: '3-jefe', world: 3, stage: 'jefe', newKeys: '', count: BOSS, speedTarget: null,
    words: ['el caballo come avena.', 'la vaca da leche.', 'uno, dos, tres, cuatro.', 'mi abuela hace bizcocho.', 'el pez nada en el mar.', 'llueve mucho en invierno.', 'zig-zag por el camino.', 'la ventana se abre.', 'el lobo y la oveja.', 'buenas noches, luna.', 'taxi, coche y metro.', 'el gato bebe leche.'],
  },
]

/** The level with that id, or undefined (worlds 4 to 6 have no content yet). */
export function levelById(id: string): Level | undefined {
  return LEVELS.find((level) => level.id === id)
}

/** Every character a level may use: the keys it and the levels before it opened. */
export function allowedChars(id: string): ReadonlySet<string> {
  const allowed = new Set<string>()
  for (const level of LEVELS) {
    for (const char of level.newKeys) allowed.add(char)
    if (level.id === id) return allowed
  }
  return new Set()
}
