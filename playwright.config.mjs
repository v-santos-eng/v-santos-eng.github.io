import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: { baseURL: 'http://127.0.0.1:8200', viewport: { width: 1440, height: 900 } },
  webServer: { command: 'python -m http.server 8200 --bind 127.0.0.1', url: 'http://127.0.0.1:8200', reuseExistingServer: !process.env.CI, stdout: 'ignore', stderr: 'ignore' },
  projects: ['chromium', 'firefox', 'webkit'].map((name) => ({
    name,
    use: { ...devices[{ chromium: 'Desktop Chrome', firefox: 'Desktop Firefox', webkit: 'Desktop Safari' }[name]], viewport: { width: 1440, height: 900 } },
  })),
});
