import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  retries: 0,
  use: {
    baseURL: 'http://127.0.0.1:4173',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command:
      'pnpm --dir examples/vanilla exec vp dev --port 4173 --strictPort --host 127.0.0.1 --bypass-lock',
    url: 'http://127.0.0.1:4173/__artboard',
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
