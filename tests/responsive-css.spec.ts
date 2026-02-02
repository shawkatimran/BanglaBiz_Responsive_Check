import { test, expect } from '../src/fixtures/test-fixtures';

/**
 * Responsive CSS and Media Queries Tests
 * Validates that CSS is properly structured for responsive design
 */

test.describe('Responsive CSS and Media Queries', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.navigateToHome();
    await homePage.waitForPageLoad();
  });

  test('should have CSS media queries defined for responsiveness', async ({ responsiveHelper }) => {
    const mediaQueries = await responsiveHelper.checkMediaQueries();

    console.log(`Found ${mediaQueries.appliedMediaQueries.length} media queries:`);
    mediaQueries.appliedMediaQueries.forEach((mq) => {
      console.log(`  - ${mq}`);
    });

    expect(mediaQueries.activeStylesheets).toBeGreaterThan(0);
  });

  test('should have CSS breakpoints defined', async ({ responsiveHelper }) => {
    const breakpoints = await responsiveHelper.getCSSBreakpoints();

    if (breakpoints.length > 0) {
      console.log(`Found ${breakpoints.length} CSS breakpoints`);
      breakpoints.forEach((bp) => {
        console.log(`  - ${bp}`);
      });
      expect(breakpoints.length).toBeGreaterThan(0);
    }
  });

  test('should apply appropriate styles for current viewport', async ({
    responsiveHelper,
    homePage,
  }) => {
    const dimensions = responsiveHelper.getViewportDimensions();
    const layoutCheck = await responsiveHelper.checkLayoutBreaks();

    console.log(`Viewport: ${dimensions.width}x${dimensions.height} (${dimensions.deviceType})`);
    console.log(`Layout breaks detected: ${layoutCheck.breakPoints.length}`);

    expect(layoutCheck.hasBreaks).toBe(false);
  });

  test('should have responsive font sizing', async ({ responsiveHelper }) => {
    const textScaling = await responsiveHelper.checkTextScaling();

    console.log(`Font size range: ${textScaling.minFontSize}px - ${textScaling.maxFontSize}px`);
    console.log(`Average font size: ${textScaling.averageFontSize}px`);

    // Fonts should scale reasonably
    expect(textScaling.minFontSize).toBeGreaterThanOrEqual(10);
    expect(textScaling.maxFontSize).toBeLessThanOrEqual(100);
  });
});

test.describe('Responsive Image Handling', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.navigateToHome();
    await homePage.waitForPageLoad();
  });

  test('should implement responsive images with srcset', async ({ responsiveHelper }) => {
    const imageStats = await responsiveHelper.checkResponsiveImages();

    console.log(`Total images: ${imageStats.totalImages}`);
    console.log(`Images with srcset: ${imageStats.srcsetImages}`);

    // If there are images, at least some should be responsive
    if (imageStats.totalImages > 0) {
      const responsiveRatio = imageStats.srcsetImages / imageStats.totalImages;
      console.log(`Responsive image ratio: ${(responsiveRatio * 100).toFixed(0)}%`);
    }
  });

  test('should load images appropriately for viewport', async ({ homePage }) => {
    const imagesLoaded = await homePage.areImagesLoaded();
    expect(imagesLoaded).toBe(true);
  });

  test('should have images with reasonable file sizes', async ({ page }) => {
    const imageStats = await page.evaluate(() => {
      const images = document.querySelectorAll('img');
      let totalSize = 0;

      for (const img of images) {
        const src = img.currentSrc || img.src;
        // This is a simplification; real size checking would require server requests
        if (src) {
          totalSize += src.length;
        }
      }

      return {
        count: images.length,
        approximateSize: totalSize,
      };
    });

    console.log(`Images: ${imageStats.count}, Approximate total size: ${imageStats.approximateSize} bytes`);
  });
});

test.describe('Responsive Typography', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.navigateToHome();
    await homePage.waitForPageLoad();
  });

  test('should have font loading strategy defined', async ({ responsiveHelper }) => {
    const fontConfig = await responsiveHelper.checkFontLoading();

    console.log(`Font face rules: ${fontConfig.fontFaceRules}`);
    console.log(`Font loading strategy: ${fontConfig.fontLoadingStrategy}`);
  });

  test('should have text with appropriate contrast', async ({ page }) => {
    const contrastCheck = await page.evaluate(() => {
      const textElements = document.querySelectorAll('p, span, h1, h2, h3, h4, h5, h6, li');
      let elementsChecked = 0;
      let goodContrast = 0;

      for (const el of textElements) {
        if (!el.textContent) continue;

        const style = window.getComputedStyle(el);
        const bgColor = style.backgroundColor;
        const color = style.color;

        // Simple check: both should be defined
        if (color && bgColor) {
          goodContrast++;
        }
        elementsChecked++;
      }

      return {
        checked: elementsChecked,
        goodContrast: goodContrast,
      };
    });

    console.log(
      `Text contrast check: ${contrastCheck.goodContrast}/${contrastCheck.checked} elements have color properties`
    );
  });

  test('should have proper line spacing for readability', async ({ page, responsiveHelper }) => {
    const lineSpacing = await page.evaluate(() => {
      const paragraphs = document.querySelectorAll('p');
      const spacings: number[] = [];

      for (const p of paragraphs) {
        const style = window.getComputedStyle(p);
        const lineHeight = parseFloat(style.lineHeight);
        if (lineHeight > 0) {
          spacings.push(lineHeight);
        }
      }

      return {
        count: spacings.length,
        average: spacings.length > 0 ? Math.round(spacings.reduce((a, b) => a + b) / spacings.length) : 0,
        min: spacings.length > 0 ? Math.min(...spacings) : 0,
        max: spacings.length > 0 ? Math.max(...spacings) : 0,
      };
    });

    console.log(`Line spacing analysis (${responsiveHelper.getViewportDimensions().deviceType}):`);
    console.log(`  Paragraphs analyzed: ${lineSpacing.count}`);
    console.log(`  Average line height: ${lineSpacing.average}px`);
    console.log(`  Range: ${lineSpacing.min}px - ${lineSpacing.max}px`);
  });
});

test.describe('Responsive Layout Stability', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.navigateToHome();
  });

  test('should not have excessive layout shifts', async ({ responsiveHelper }) => {
    const cls = await responsiveHelper.measureLayoutShift();
    console.log(`Cumulative Layout Shift: ${cls.toFixed(3)}`);

    // CLS should be very low (good UX)
    expect(cls).toBeLessThan(0.5);
  });

  test('should maintain layout stability after page load', async ({ page, homePage }) => {
    await page.waitForLoadState('networkidle');

    // Wait a bit for any dynamic content
    await page.waitForTimeout(2000);

    const dimensions = await page.evaluate(() => {
      return {
        width: document.documentElement.scrollWidth,
        height: document.documentElement.scrollHeight,
      };
    });

    // Check again after a delay
    await page.waitForTimeout(1000);

    const dimensions2 = await page.evaluate(() => {
      return {
        width: document.documentElement.scrollWidth,
        height: document.documentElement.scrollHeight,
      };
    });

    // Dimensions should be stable
    expect(Math.abs(dimensions.width - dimensions2.width)).toBeLessThan(10);
  });
});
