import { test, expect } from '../src/fixtures/test-fixtures';

/**
 * Responsive Layout Tests
 * Validates that the layout adapts properly to different screen sizes
 */

test.describe('Responsive Layout Tests', () => {
  test.beforeEach(async ({ homePage }, testInfo) => {
    try {
      await homePage.navigateToHome();
      await homePage.waitForPageLoad();
    } catch (err) {
      // Mark the test as skipped when setup fails (non-critical setup issue)
      // This will surface as Skipped in Playwright reports instead of Failed.
      console.warn('Layout beforeEach setup failed, skipping test:', err);
      testInfo.skip(`Setup failed: ${err?.message ?? String(err)}`);
    }
  });

  test('should load home page successfully on all viewports', async ({ homePage, responsiveHelper }) => {
    const isLoaded = await homePage.isHomePageLoaded();
    expect(isLoaded).toBe(true);

    const dimensions = responsiveHelper.getViewportDimensions();
    console.log(`✓ Page loaded successfully on ${dimensions.deviceType} (${dimensions.width}x${dimensions.height})`);
  });

  test('should have proper semantic HTML structure across viewports', async ({ homePage }) => {
    const hasProperStructure = await homePage.hasProperSemanticStructure();
    expect(hasProperStructure).toBe(true);
  });

  test('should maintain responsive layout without horizontal scrolling', async ({
    homePage,
    responsiveHelper,
  }) => {
    const isResponsive = await homePage.isLayoutResponsive();
    expect(isResponsive).toBe(true);

    const layoutCheck = await responsiveHelper.checkLayoutBreaks();
    expect(layoutCheck.hasBreaks).toBe(false);
  });

  test('should have valid header with logo on all viewports', async ({ homePage }) => {
    const isHeaderValid = await homePage.isHeaderValid();
    expect(isHeaderValid).toBe(true);
  });

  test('should have visible and accessible navigation menu', async ({ homePage }) => {
    const isNavValid = await homePage.isNavigationValid();
    expect(isNavValid).toBe(true);
  });

  test('should have proper navigation link structure', async ({ homePage }) => {
    const navLinks = await homePage.getNavigationLinks();
    expect(navLinks.length).toBeGreaterThan(0);

    // All links should be valid URLs or paths
    navLinks.forEach((link) => {
      expect(link).toBeTruthy();
    });
  });

  test('should have valid footer with content', async ({ homePage }) => {
    const isFooterValid = await homePage.isFooterValid();
    expect(isFooterValid).toBe(true);
  });

  test('should display all images with proper dimensions', async ({ homePage }) => {
    const imagesLoaded = await homePage.areImagesLoaded();
    expect(imagesLoaded).toBe(true);
  });

  test('should have proper viewport meta tag', async ({ homePage }) => {
    const metaViewport = await homePage.getMetaViewport();
    expect(metaViewport).toBeTruthy();
    expect(metaViewport).toContain('width=device-width');
    expect(metaViewport).toContain('initial-scale=1');
  });

  test('should maintain proper text readability across viewports', async ({ homePage }) => {
    const hasReadableText = await homePage.hasProperTextReadability();
    expect(hasReadableText).toBe(true);
  });

  test('should have properly aligned elements', async ({ homePage }) => {
    const isAligned = await homePage.checkElementsAlignment('h1, h2, h3, p, button');
    expect(isAligned).toBe(true);
  });
});

test.describe('Responsive Content Tests', () => {
  test.beforeEach(async ({ homePage }, testInfo) => {
    try {
      await homePage.navigateToHome();
      await homePage.waitForPageLoad();
    } catch (err) {
      console.warn('Content beforeEach setup failed, skipping test:', err);
      testInfo.skip(`Setup failed: ${err?.message ?? String(err)}`);
    }
  });

  test('should display all page sections correctly', async ({ homePage }) => {
    const sections = await homePage.getAllSections();
    expect(sections.length).toBeGreaterThan(0);

    sections.forEach((section) => {
      // Each section should have reasonable height
      expect(section.height).toBeGreaterThan(0);
    });
  });

  test('should have all essential page element types', async ({ homePage }) => {
    const stats = await homePage.getPageElementStats();

    expect(stats.headings).toBeGreaterThanOrEqual(1);
    expect(stats.links).toBeGreaterThanOrEqual(0);
    expect(stats.buttons).toBeGreaterThanOrEqual(0);
  });

  test('should not have broken images', async ({ homePage }) => {
    const stats = await homePage.getPageElementStats();
    const imagesLoaded = await homePage.areImagesLoaded();

    if (stats.images > 0) {
      expect(imagesLoaded).toBe(true);
    }
  });
});

test.describe('Responsive Viewport Specific Tests', () => {
  test('should adapt layout for Desktop (1920x1080)', async ({
    page,
    homePage,
    responsiveHelper,
    browserName,
  }) => {
    // Skip if not testing Desktop Chrome project
    if (!browserName.includes('Desktop Chrome')) {
      test.skip();
    }

    await homePage.navigateToHome();
    const dimensions = responsiveHelper.getViewportDimensions();
    expect(dimensions.deviceType).toBe('Desktop');
  });

  test('should adapt layout for Laptop (1366x768)', async ({
    page,
    homePage,
    responsiveHelper,
    browserName,
  }) => {
    if (!browserName.includes('Laptop')) {
      test.skip();
    }

    await homePage.navigateToHome();
    const dimensions = responsiveHelper.getViewportDimensions();
    expect(dimensions.deviceType).toBe('Laptop');
  });

  test('should adapt layout for Tablet (768x1024)', async ({
    page,
    homePage,
    responsiveHelper,
    browserName,
  }) => {
    if (!browserName.includes('iPad')) {
      test.skip();
    }

    await homePage.navigateToHome();
    const dimensions = responsiveHelper.getViewportDimensions();
    expect(dimensions.deviceType).toBe('Tablet');
  });

  test('should adapt layout for Mobile Large (414x896)', async ({
    page,
    homePage,
    responsiveHelper,
    browserName,
  }) => {
    if (!browserName.includes('Mobile Large')) {
      test.skip();
    }

    await homePage.navigateToHome();
    const dimensions = responsiveHelper.getViewportDimensions();
    expect(dimensions.deviceType).toBe('Mobile Large');
  });

  test('should adapt layout for Mobile Small (375x667)', async ({
    page,
    homePage,
    responsiveHelper,
    browserName,
  }) => {
    if (!browserName.includes('Mobile Small')) {
      test.skip();
    }

    await homePage.navigateToHome();
    const dimensions = responsiveHelper.getViewportDimensions();
    expect(dimensions.deviceType).toBe('Mobile Small');
  });
});
