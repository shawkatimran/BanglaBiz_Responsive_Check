import { test as base } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { ResponsiveTestHelper } from '../pages/ResponsiveTestHelper';

/**
 * Custom test fixture extending Playwright test
 * Provides page object instances for all tests
 */
type TestFixtures = {
  homePage: HomePage;
  responsiveHelper: ResponsiveTestHelper;
};

export const test = base.extend<TestFixtures>({
  homePage: async ({ page }, use) => {
    const homePage = new HomePage(page);
    await use(homePage);
  },

  responsiveHelper: async ({ page }, use) => {
    const responsiveHelper = new ResponsiveTestHelper(page);
    await use(responsiveHelper);
  },
});

export { expect } from '@playwright/test';
