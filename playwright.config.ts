import { defineConfig, devices } from '@playwright/test'

const BASE_URL = process.env.BOX_BASE_URL ?? 'http://localhost:3001'

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 60_000,
  expect: { timeout: 5_000 },
  fullyParallel: false,
  // Los specs comparten la misma base y el registro público está limitado a
  // 3/min por IP: en paralelo se pisan entre sí (429 y membresías cruzadas).
  workers: 1,
  retries: 0,
  reporter: 'list',
  globalSetup: './tests/e2e/global-setup.ts',
  use: {
    baseURL: BASE_URL,
    trace: 'retain-on-failure',
    storageState: 'tests/e2e/storage.json',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
})
