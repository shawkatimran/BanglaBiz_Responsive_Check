import { defineConfig, devices } from '@playwright/test';

const baseURL = 'https://bbp-r2uat.oss.net.bd/';

// Define viewport configurations for different devices
const viewportConfigs = {
  desktop: {
    name: 'Desktop',
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
  },
  laptop: {
    name: 'Laptop',
    viewport: { width: 1366, height: 768 },
    deviceScaleFactor: 1,
  },
  tablet: {
    name: 'Tablet',
    viewport: { width: 768, height: 1024 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  },
  mobileLarge: {
    name: 'Mobile Large',
    viewport: { width: 414, height: 896 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
  },
  mobileSmall: {
    name: 'Mobile Small',
    viewport: { width: 375, height: 667 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  },
};

export default defineConfig({
  testDir: './tests',
  globalSetup: './src/utils/global-setup',
  testMatch: '**/*.spec.ts',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [
    ['html', { outputFolder: 'playwright-report' }],
    ['json', { outputFile: 'test-results/results.json' }],
    ['junit', { outputFile: 'test-results/results.xml' }],
    ['list'],
  ],
  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  webServer: undefined, // Not needed since we're testing an external URL

  projects: [
    {
      name: 'Desktop Chrome',
      use: {
        ...devices['Desktop Chrome'],
        ...viewportConfigs.desktop,
      },
    },
    {
      name: 'Laptop Chrome',
      use: {
        ...devices['Desktop Chrome'],
        ...viewportConfigs.laptop,
      },
    },
    {
      name: 'Tablet iPad',
      use: {
        ...devices['iPad Pro'],
        ...viewportConfigs.tablet,
      },
    },
    {
      name: 'Mobile Large',
      use: {
        ...devices['Pixel 5'],
        ...viewportConfigs.mobileLarge,
      },
    },
    {
      name: 'Mobile Small iPhone SE',
      use: {
        ...devices['iPhone SE'],
        ...viewportConfigs.mobileSmall,
      },
    },
  ],
});
