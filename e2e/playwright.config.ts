import { defineConfig, devices } from '@playwright/test';

const executablePath = process.env.CHROMIUM; // valinnainen: valmiiksi asennettu selain
export default defineConfig({
  testDir: './specs',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: 'list',
  use: { baseURL: 'http://localhost:4444', locale: 'fi-FI', launchOptions: { executablePath, args: ['--autoplay-policy=no-user-gesture-required'] } },
  projects: [
    { name: 'tietokone', use: { ...devices['Desktop Chrome'], locale: 'fi-FI' } },
    { name: 'kännykkä', use: { ...devices['Pixel 5'], locale: 'fi-FI' } },
  ],
  webServer: { command: 'python3 -m http.server 4444 --directory ../public', url: 'http://localhost:4444', reuseExistingServer: !process.env.CI },
});
