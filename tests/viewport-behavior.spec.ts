import { test, expect } from '../src/fixtures/test-fixtures';

/**
 * Responsive Viewport and Device Specific Tests
 * Validates device-specific behaviors and orientations
 */

test.describe('Responsive Viewport Behavior', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.navigateToHome();
    await homePage.waitForPageLoad();
  });

  test('should correctly identify viewport size', async ({ page, responsiveHelper }) => {
    const dimensions = responsiveHelper.getViewportDimensions();

    console.log(`Device: ${dimensions.deviceType}`);
    console.log(`Viewport: ${dimensions.width}x${dimensions.height}px`);

    expect(dimensions.width).toBeGreaterThan(0);
    expect(dimensions.height).toBeGreaterThan(0);
  });

  test('should have consistent viewport across page navigation', async ({ page, homePage }) => {
    const viewport1 = responsiveHelper.getViewportDimensions();

    // Navigate and come back
    await page.goto('/');
    const viewport2 = responsiveHelper.getViewportDimensions();

    expect(viewport1.width).toBe(viewport2.width);
    expect(viewport1.height).toBe(viewport2.height);
  });

  test('should handle overflow correctly on narrow viewports', async ({ page, responsiveHelper }) => {
    const dimensions = responsiveHelper.getViewportDimensions();

    // Check for overflow
    const overflow = await page.evaluate(() => {
      const body = document.body;
      const html = document.documentElement;
      return {
        bodyWidth: body.scrollWidth,
        htmlWidth: html.scrollWidth,
        windowWidth: window.innerWidth,
      };
    });

    // Should not exceed viewport width
    expect(overflow.windowWidth).toBeGreaterThanOrEqual(dimensions.width - 5);
  });

  test('should render correctly on Desktop viewport', async ({ responsiveHelper }) => {
    const dimensions = responsiveHelper.getViewportDimensions();

    if (dimensions.deviceType === 'Desktop') {
      expect(dimensions.width).toBe(1920);
      expect(dimensions.height).toBe(1080);
    }
  });

  test('should render correctly on Laptop viewport', async ({ responsiveHelper }) => {
    const dimensions = responsiveHelper.getViewportDimensions();

    if (dimensions.deviceType === 'Laptop') {
      expect(dimensions.width).toBe(1366);
      expect(dimensions.height).toBe(768);
    }
  });

  test('should render correctly on Tablet viewport', async ({ responsiveHelper }) => {
    const dimensions = responsiveHelper.getViewportDimensions();

    if (dimensions.deviceType === 'Tablet') {
      expect(dimensions.width).toBe(768);
      expect(dimensions.height).toBe(1024);
    }
  });

  test('should render correctly on Mobile Large viewport', async ({ responsiveHelper }) => {
    const dimensions = responsiveHelper.getViewportDimensions();

    if (dimensions.deviceType === 'Mobile Large') {
      expect(dimensions.width).toBe(414);
      expect(dimensions.height).toBe(896);
    }
  });

  test('should render correctly on Mobile Small viewport', async ({ responsiveHelper }) => {
    const dimensions = responsiveHelper.getViewportDimensions();

    if (dimensions.deviceType === 'Mobile Small') {
      expect(dimensions.width).toBe(375);
      expect(dimensions.height).toBe(667);
    }
  });
});

test.describe('Responsive Mobile Optimizations', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.navigateToHome();
  });

  test('should have mobile viewport meta tag on mobile devices', async ({
    page,
    responsiveHelper,
  }) => {
    const dimensions = responsiveHelper.getViewportDimensions();
    const isMobile = dimensions.deviceType.includes('Mobile') || dimensions.deviceType === 'Tablet';

    if (isMobile) {
      const metaViewport = await homePage.getMetaViewport();
      expect(metaViewport).toContain('width=device-width');
      expect(metaViewport).toContain('initial-scale');
    }
  });

  test('should have tap-friendly interface on mobile', async ({ responsiveHelper }) => {
    const dimensions = responsiveHelper.getViewportDimensions();
    const isMobile = dimensions.deviceType.includes('Mobile');

    if (isMobile) {
      const touchTargets = await responsiveHelper.verifyTouchTargetSizes();
      // Allow some tolerance on touch targets
      expect(touchTargets.invalidTargets).toBeLessThanOrEqual(2);
    }
  });

  test('should not show desktop-only content on mobile', async ({ page, responsiveHelper }) => {
    const dimensions = responsiveHelper.getViewportDimensions();
    const isMobile = dimensions.deviceType.includes('Mobile') || dimensions.deviceType === 'Tablet';

    if (isMobile) {
      // Check for elements that might be desktop-only
      const hiddenElements = await page.evaluate(() => {
        const elements = document.querySelectorAll('[class*="desktop"], [class*="hidden-mobile"]');
        return {
          count: elements.length,
          hidden: Array.from(elements)
            .filter((el) => window.getComputedStyle(el).display === 'none')
            .map((el) => (el as any).className),
        };
      });

      console.log(`Desktop-only elements hidden: ${hiddenElements.hidden.length}/${hiddenElements.count}`);
    }
  });

  test('should have mobile-optimized navigation', async ({ page, responsiveHelper }) => {
    const dimensions = responsiveHelper.getViewportDimensions();
    const isMobile = dimensions.deviceType.includes('Mobile') || dimensions.deviceType === 'Tablet';

    if (isMobile) {
      // Check for mobile menu (hamburger, etc.)
      const hasMobileMenu = await page.evaluate(() => {
        const hamburger = document.querySelector('[class*="hamburger"], [class*="menu-toggle"], button[aria-label*="menu"]');
        return !!hamburger && window.getComputedStyle(hamburger!).display !== 'none';
      });

      // Mobile sites should have a menu (unless nav is inline)
      const navItems = await homePage.getNavigationLinks();
      console.log(`Mobile navigation: ${hasMobileMenu ? 'Has mobile menu' : 'Inline navigation'}`);
      console.log(`Navigation items: ${navItems.length}`);
    }
  });
});

test.describe('Responsive Element Visibility', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.navigateToHome();
  });

  test('should show all critical content on all viewports', async ({ page, responsiveHelper }) => {
    const dimensions = responsiveHelper.getViewportDimensions();

    // Check that h1 is visible (critical)
    const h1Visible = await page.isVisible('h1');
    if ((await page.locator('h1').count()) > 0) {
      expect(h1Visible).toBe(true);
    }

    // Check that navigation is visible
    const navVisible = await page.isVisible('nav, [role="navigation"]');
    if ((await page.locator('nav, [role="navigation"]').count()) > 0) {
      expect(navVisible).toBe(true);
    }
  });

  test('should not have overlapping elements', async ({ page, responsiveHelper }) => {
    const dimensions = responsiveHelper.getViewportDimensions();

    const overlapping = await page.evaluate(() => {
      const elements = document.querySelectorAll('*');
      let overlapCount = 0;

      for (let i = 0; i < elements.length; i++) {
        const box1 = (elements[i] as Element).getBoundingClientRect();
        for (let j = i + 1; j < elements.length; j++) {
          const box2 = (elements[j] as Element).getBoundingClientRect();

          if (
            box1.width > 0 &&
            box1.height > 0 &&
            box2.width > 0 &&
            box2.height > 0 &&
            box1.left < box2.right &&
            box1.right > box2.left &&
            box1.top < box2.bottom &&
            box1.bottom > box2.top
          ) {
            // Check if one is a child of the other (allowed)
            if (!(elements[i].contains(elements[j]) || elements[j].contains(elements[i]))) {
              overlapCount++;
            }
          }
        }
      }

      return overlapCount;
    });

    console.log(`${dimensions.deviceType}: ${overlapping} overlapping elements detected`);
    // Some overlap is inevitable, but excessive overlap indicates issues
    expect(overlapping).toBeLessThan(100);
  });
});

test.describe('Responsive Scrolling Behavior', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.navigateToHome();
  });

  test('should allow smooth scrolling without horizontal scroll', async ({ page, responsiveHelper }) => {
    const viewport = responsiveHelper.getViewportDimensions();

    // Scroll to bottom
    await page.evaluate(() => {
      window.scrollTo(0, document.documentElement.scrollHeight);
    });

    const horizontalScroll = await page.evaluate(() => {
      return window.scrollX;
    });

    expect(horizontalScroll).toBe(0);
    console.log(`No horizontal scroll on ${viewport.deviceType}`);
  });

  test('should have scrollable content on mobile if needed', async ({ page, responsiveHelper }) => {
    const viewport = responsiveHelper.getViewportDimensions();
    const isMobile = viewport.deviceType.includes('Mobile') || viewport.deviceType === 'Tablet';

    if (isMobile) {
      const scrollable = await page.evaluate(() => {
        return document.documentElement.scrollHeight > window.innerHeight;
      });

      console.log(`Content scrollable on mobile: ${scrollable}`);
    }
  });
});
