import js from '@eslint/js'
import nextPlugin from '@next/eslint-plugin-next'
import reactHooks from 'eslint-plugin-react-hooks'
import sonarjs from 'eslint-plugin-sonarjs'
import tseslint from 'typescript-eslint'

// Límites del §7 del diseño del arnés (docs/fuentes/universal-stack-harness…).
// Cambiarlos requiere la aprobación de la persona.
/** @type {import('eslint').Linter.RulesRecord} */
const LIMITS = {
  'max-lines': ['error', { max: 250, skipBlankLines: true, skipComments: true }],
  'max-lines-per-function': ['error', { max: 50, skipBlankLines: true, skipComments: true }],
  'sonarjs/cognitive-complexity': ['error', 15],
  'max-params': ['error', 4],
  'max-depth': ['error', 3],
}

// El núcleo del juego no lee el reloj ni el azar ni toca el entorno: entran como parámetros.
/** @type {import('eslint').Linter.RulesRecord} */
const PURE_CORE = {
  'no-restricted-globals': [
    'error',
    ...['window', 'document', 'navigator', 'localStorage', 'sessionStorage', 'fetch', 'process', 'globalThis', 'setTimeout', 'setInterval', 'performance', 'crypto'].map(
      (name) => ({ name, message: 'src/game/ es puro: recibe lo que necesita como parámetro.' }),
    ),
  ],
  'no-restricted-properties': [
    'error',
    { object: 'Math', property: 'random', message: 'El azar entra como parámetro.' },
    { object: 'Date', property: 'now', message: 'El tiempo entra como parámetro.' },
  ],
  'no-restricted-syntax': [
    'error',
    { selector: "NewExpression[callee.name='Date'][arguments.length=0]", message: 'El tiempo entra como parámetro.' },
  ],
}

export default tseslint.config(
  { ignores: ['node_modules/', '.lictor/', '.amplify/', '.next/', 'dist/', 'coverage/', 'next-env.d.ts',
    // Generado por `aws amplifygen3 local gen-types` (scripts/gen-types.sh): §7, el código generado no cuenta.
    'src/**/*.types.ts'] },
  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  {
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
  },
  {
    // Los stubs del driver de Lictor llevan sus parámetros con _ hasta que se implementan
    // (aprobado por la persona el 2026-12-09); un _x que sí se usa se marca, para renombrarlo.
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', reportUsedIgnorePattern: true }],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ...nextPlugin.configs['core-web-vitals'],
  },
  {
    files: ['src/**/*.tsx'],
    ...reactHooks.configs.flat['recommended-latest'],
  },
  {
    // Los stubs del driver de Lictor llevan sus parámetros con _ hasta que se implementan
    // (aprobado por la persona el 2026-12-09); un _x que sí se usa se marca, para renombrarlo.
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', reportUsedIgnorePattern: true }],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: { sonarjs },
    rules: LIMITS,
  },
  {
    // Tests unitarios: 500 líneas por fichero y funciones sin límite (§7, provisional).
    files: ['src/**/*.spec.{ts,tsx}'],
    rules: {
      'max-lines': ['error', { max: 500, skipBlankLines: true, skipComments: true }],
      'max-lines-per-function': 'off',
    },
  },
  {
    files: ['src/game/**/*.ts'],
    ignores: ['src/game/**/*.spec.ts'],
    rules: PURE_CORE,
  },
  {
    files: ['**/*.{js,cjs,mjs}'],
    ...tseslint.configs.disableTypeChecked,
  },
)
