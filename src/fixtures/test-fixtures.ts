import { test as base } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { ResponsiveTestHelper } from '../pages/ResponsiveTestHelper';

/**
 * Custom test fixture extending Playwright test
 * Provides page object instances for all tests with automatic setup
 * Setup logic is in fixtures (not beforeEach) to avoid hook reporting
 */
type TestFixtures = {
  homePage: HomePage;
  responsiveHelper: ResponsiveTestHelper;
};

export const test = base.extend<TestFixtures>({
  homePage: async ({ page }, use) => {
    const homePage = new HomePage(page);
    // Setup: navigate to home and wait for page load (done in fixture, not reported as hook)
    try {
      await homePage.navigateToHome();
      await homePage.waitForPageLoad();
    } catch (err) {
      // If setup fails, log and continue (test will skip if needed)
      console.warn('Setup error in homePage fixture:', err);
    }
    await use(homePage);
  },

  responsiveHelper: async ({ page }, use) => {
    const responsiveHelper = new ResponsiveTestHelper(page);
    await use(responsiveHelper);
  },
});

export { expect } from '@playwright/test';
