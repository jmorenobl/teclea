import { defineConfig, devices } from '@playwright/test'

const PORT = 3100
const external = process.env['E2E_BASE_URL']

// Smoke (capa 3 del §8): la app construida y arrancada de verdad, con el backend local de
// Amplify (scripts/with-backend.sh), o la URL desplegada en E2E_BASE_URL.
export default defineConfig({
  testDir: 'e2e',
  testMatch: '**/*.e2e.ts',
  fullyParallel: true,
  forbidOnly: true,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: external ?? `http://localhost:${String(PORT)}`,
    locale: 'es-ES',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
  ],
  ...(external === undefined
    ? {
        webServer: {
          command: `sh scripts/with-backend.sh sh -c 'next build && next start -p ${String(PORT)}'`,
          url: `http://localhost:${String(PORT)}/es`,
          timeout: 300_000,
          reuseExistingServer: false,
          gracefulShutdown: { signal: 'SIGTERM', timeout: 30_000 },
          env: { NEXT_TELEMETRY_DISABLED: '1', PATH: `${process.cwd()}/node_modules/.bin:${process.env['PATH'] ?? ''}` },
        },
      }
    : {}),
})
