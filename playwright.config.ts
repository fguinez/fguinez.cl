import { defineConfig, devices } from '@playwright/test';

/**
 * A port of its own, so a dev server on Astro's default 4321 is never mistaken
 * for the production-like build. Override with E2E_PORT.
 */
const port = Number(process.env['E2E_PORT'] ?? 8788);
const isCI = Boolean(process.env['CI']);

/**
 * Screenshots depend on the OS font stack, so baselines are recorded on Linux
 * in CI (see CONTRIBUTING.md). Locally, visual tests run only with VISUAL=1.
 */
const runVisual = isCI || process.env['VISUAL'] === '1';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? [['github'], ['html', { open: 'never' }]] : 'list',
  snapshotPathTemplate: '{testDir}/__screenshots__/{projectName}/{arg}{ext}',
  expect: {
    toHaveScreenshot: { maxDiffPixelRatio: 0.001, animations: 'disabled' },
  },
  use: {
    baseURL: `http://localhost:${port}`,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'light',
      use: { ...devices['Desktop Chrome'], colorScheme: 'light' },
      testIgnore: runVisual ? [] : ['**/visual.spec.ts'],
    },
    {
      name: 'dark',
      use: { ...devices['Desktop Chrome'], colorScheme: 'dark' },
      testMatch: runVisual ? ['**/a11y.spec.ts', '**/visual.spec.ts'] : ['**/a11y.spec.ts'],
    },
  ],
  // `wrangler dev` serves `dist/` like production: `_headers`, 404 pages, redirects.
  webServer: {
    command: `pnpm exec wrangler dev --port ${port}`,
    url: `http://localhost:${port}`,
    // Never test a server this config did not start: it may not be `wrangler dev`.
    reuseExistingServer: false,
    env: { WRANGLER_SEND_METRICS: 'false' },
  },
});
