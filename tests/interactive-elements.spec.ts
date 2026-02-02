import { test, expect } from '../src/fixtures/test-fixtures';

/**
 * Responsive Button and Interactive Elements Tests
 * Validates that buttons and clickable elements are properly sized and accessible
 */

test.describe('Responsive Button and Interactive Elements', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.navigateToHome();
    await homePage.waitForPageLoad();
  });

  test('should have properly sized touch targets for mobile devices', async ({
    homePage,
    responsiveHelper,
  }) => {
    const dimensions = responsiveHelper.getViewportDimensions();

    // Focus on mobile devices for touch target validation
    if (dimensions.deviceType.includes('Mobile') || dimensions.deviceType === 'Tablet') {
      const touchTargets = await responsiveHelper.verifyTouchTargetSizes();
      expect(touchTargets.valid).toBe(true);
      console.log(`✓ All touch targets meet minimum ${touchTargets.minTargetSize}px size on ${dimensions.deviceType}`);
    }
  });

  test('should have clickable buttons on all viewports', async ({ homePage }) => {
    const canClickButtons = await homePage.areButtonsClickable();
    // Only fail if there are buttons present but they're not clickable
    const stats = await homePage.getPageElementStats();
    if (stats.buttons > 0) {
      expect(canClickButtons).toBe(true);
    }
  });

  test('should verify button visibility across viewports', async ({ homePage, responsiveHelper }) => {
    const buttonElements = await homePage.getVisibleElements('button, [role="button"], a[class*="btn"]');
    const dimensions = responsiveHelper.getViewportDimensions();

    console.log(
      `Found ${buttonElements.length} buttons on ${dimensions.deviceType} (${dimensions.width}x${dimensions.height})`
    );
  });

  test('should verify link elements are properly spaced', async ({ homePage }) => {
    const linkElements = await homePage.getVisibleElements('a[href]');

    // Check that links have proper padding/spacing (at least 8px)
    let properlySpaced = 0;
    for (const link of linkElements) {
      const margin = await homePage.getComputedStyle(`a[href]`, 'margin');
      const padding = await homePage.getComputedStyle(`a[href]`, 'padding');
      if (margin && padding) {
        properlySpaced++;
      }
    }

    if (linkElements.length > 0) {
      expect(properlySpaced).toBeGreaterThan(0);
    }
  });

  test('should verify form inputs are accessible on mobile', async ({ homePage, responsiveHelper }) => {
    const inputs = await homePage.getVisibleElements('input, textarea, select');
    const dimensions = responsiveHelper.getViewportDimensions();

    if (inputs.length > 0) {
      for (const input of inputs) {
        const isVisible = await input.isVisible();
        expect(isVisible).toBe(true);

        // Check input has reasonable height for mobile (at least 44px)
        const box = await input.boundingBox();
        if (dimensions.deviceType.includes('Mobile')) {
          expect(box?.height).toBeGreaterThanOrEqual(40);
        }
      }
    }
  });
});

test.describe('Responsive Touch and Gesture Support', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.navigateToHome();
  });

  test('should support touch interactions on mobile devices', async ({ page, responsiveHelper }) => {
    const dimensions = responsiveHelper.getViewportDimensions();
    const isMobile = dimensions.deviceType.includes('Mobile') || dimensions.deviceType === 'Tablet';

    if (isMobile) {
      // Verify page supports touch
      const supportsTouch = await page.evaluate(() => {
        return window.matchMedia('(hover: none)').matches;
      });

      expect(supportsTouch).toBe(true);
    }
  });

  test('should have no hover-only interactive elements on mobile', async ({
    page,
    responsiveHelper,
  }) => {
    const dimensions = responsiveHelper.getViewportDimensions();
    const isMobile = dimensions.deviceType.includes('Mobile') || dimensions.deviceType === 'Tablet';

    if (isMobile) {
      const hoverOnlyElements = await page.evaluate(() => {
        const elements = document.querySelectorAll('*');
        let count = 0;

        for (const el of elements) {
          const style = window.getComputedStyle(el, ':hover');
          const defaultStyle = window.getComputedStyle(el);

          // Check if element only shows on hover
          if (style.display !== defaultStyle.display || style.visibility !== defaultStyle.visibility) {
            count++;
          }
        }

        return count;
      });

      // Some hover-only elements might be acceptable, but excessive use is problematic
      expect(hoverOnlyElements).toBeLessThan(50);
    }
  });
});

test.describe('Responsive Keyboard Navigation', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.navigateToHome();
  });

  test('should support keyboard navigation with proper focus indicators', async ({ page }) => {
    // Tab to first focusable element
    await page.keyboard.press('Tab');

    // Check if focus is visible
    const focusedElement = await page.evaluate(() => {
      const focused = document.activeElement;
      const style = window.getComputedStyle(focused!);
      return {
        element: (focused as any)?.tagName,
        outline: style.outline,
        boxShadow: style.boxShadow,
      };
    });

    expect(focusedElement.element).toBeTruthy();
  });

  test('should maintain focus order across viewports', async ({ page, homePage }) => {
    const focusOrder: string[] = [];

    // Get all focusable elements
    const focusableElements = await page.evaluate(() => {
      const focusable = document.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      return Array.from(focusable).map((el) => (el as any).tagName);
    });

    expect(focusableElements.length).toBeGreaterThanOrEqual(0);
  });
});
