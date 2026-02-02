import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Responsive Utility Page Object Model
 * Contains helper methods for responsive testing across different viewports
 */
export class ResponsiveTestHelper extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  /**
   * Get current viewport dimensions
   */
  getViewportDimensions(): {
    width: number;
    height: number;
    deviceType: string;
  } {
    const viewport = this.getViewportSize();
    if (!viewport) {
      throw new Error('No viewport size available');
    }

    let deviceType = 'Unknown';
    if (viewport.width >= 1920) {
      deviceType = 'Desktop';
    } else if (viewport.width >= 1366) {
      deviceType = 'Laptop';
    } else if (viewport.width >= 768) {
      deviceType = 'Tablet';
    } else if (viewport.width >= 414) {
      deviceType = 'Mobile Large';
    } else {
      deviceType = 'Mobile Small';
    }

    return {
      width: viewport.width,
      height: viewport.height,
      deviceType,
    };
  }

  /**
   * Check if layout breaks at current viewport
   */
  async checkLayoutBreaks(): Promise<{
    hasBreaks: boolean;
    breakPoints: string[];
  }> {
    const breakPoints: string[] = [];

    // Check for horizontal overflow
    const hasHorizontalScroll = await this.page.evaluate(() => {
      return window.innerWidth < document.documentElement.scrollWidth;
    });
    if (hasHorizontalScroll) {
      breakPoints.push('Horizontal scrolling detected');
    }

    // Check for elements with inline widths
    const elementsWithFixedWidth = await this.page.evaluate(() => {
      const elements = document.querySelectorAll('[style*="width"]');
      const fixedWidths = [];
      for (const el of elements) {
        const style = window.getComputedStyle(el);
        const width = parseFloat(style.width);
        if (width > window.innerWidth) {
          fixedWidths.push(`Element with width ${width}px exceeds viewport ${window.innerWidth}px`);
        }
      }
      return fixedWidths;
    });

    if (elementsWithFixedWidth.length > 0) {
      breakPoints.push(...elementsWithFixedWidth);
    }

    return {
      hasBreaks: breakPoints.length > 0,
      breakPoints,
    };
  }

  /**
   * Verify touch targets are properly sized for mobile devices
   */
  async verifyTouchTargetSizes(): Promise<{
    valid: boolean;
    invalidTargets: number;
    minTargetSize: number;
  }> {
    const minTargetSize = 44; // WCAG recommended size

    const invalidTargets = await this.page.evaluate((minSize) => {
      const clickableElements = document.querySelectorAll(
        'button, a[href], [role="button"], input[type="button"], input[type="submit"]'
      );

      let invalidCount = 0;
      for (const el of clickableElements) {
        const rect = el.getBoundingClientRect();
        if (rect.width < minSize || rect.height < minSize) {
          invalidCount++;
        }
      }

      return invalidCount;
    }, minTargetSize);

    return {
      valid: invalidTargets === 0,
      invalidTargets,
      minTargetSize,
    };
  }

  /**
   * Check CSS media queries are applied correctly
   */
  async checkMediaQueries(): Promise<{
    appliedMediaQueries: string[];
    activeStylesheets: number;
  }> {
    const result = await this.page.evaluate(() => {
      const appliedQueries: string[] = [];
      const stylesheets = document.styleSheets;

      for (const stylesheet of stylesheets) {
        try {
          const rules = stylesheet.cssRules || stylesheet.rules;
          for (const rule of rules) {
            if ((rule as any).media) {
              const mediaText = (rule as any).media.mediaText;
              if (mediaText) {
                appliedQueries.push(mediaText);
              }
            }
          }
        } catch {
          // Cross-origin stylesheet, skip
        }
      }

      return {
        appliedQueries: [...new Set(appliedQueries)],
        activeStylesheets: stylesheets.length,
      };
    });

    return {
      appliedMediaQueries: result.appliedQueries,
      activeStylesheets: result.activeStylesheets,
    };
  }

  /**
   * Verify responsive images are being served
   */
  async checkResponsiveImages(): Promise<{
    totalImages: number;
    responsiveImages: number;
    srcsetImages: number;
  }> {
    const stats = await this.page.evaluate(() => {
      const images = document.querySelectorAll('img');
      let responsiveCount = 0;
      let srcsetCount = 0;

      for (const img of images) {
        if (img.srcset) {
          responsiveCount++;
          srcsetCount++;
        }
        if (img.sizes) {
          responsiveCount++;
        }
      }

      return {
        total: images.length,
        responsive: responsiveCount,
        srcset: srcsetCount,
      };
    });

    return {
      totalImages: stats.total,
      responsiveImages: stats.responsive,
      srcsetImages: stats.srcset,
    };
  }

  /**
   * Check text scaling on mobile devices
   */
  async checkTextScaling(): Promise<{
    textAutosizingEnabled: boolean;
    minFontSize: number;
    maxFontSize: number;
    averageFontSize: number;
  }> {
    const result = await this.page.evaluate(() => {
      const textElements = document.querySelectorAll('p, span, div, h1, h2, h3, h4, h5, h6, li');
      const fontSizes: number[] = [];

      for (const el of textElements) {
        const fontSize = parseInt(window.getComputedStyle(el).fontSize);
        if (fontSize > 0) {
          fontSizes.push(fontSize);
        }
      }

      return {
        minFontSize: Math.min(...fontSizes),
        maxFontSize: Math.max(...fontSizes),
        averageFontSize: Math.round(fontSizes.reduce((a, b) => a + b, 0) / fontSizes.length),
      };
    });

    return {
      textAutosizingEnabled: result.minFontSize >= 10,
      minFontSize: result.minFontSize,
      maxFontSize: result.maxFontSize,
      averageFontSize: result.averageFontSize,
    };
  }

  /**
   * Get all CSS breakpoints defined in stylesheets
   */
  async getCSSBreakpoints(): Promise<string[]> {
    const breakpoints = await this.page.evaluate(() => {
      const breakpointSet = new Set<string>();
      const stylesheets = document.styleSheets;

      for (const stylesheet of stylesheets) {
        try {
          const rules = stylesheet.cssRules || stylesheet.rules;
          for (const rule of rules) {
            if ((rule as any).media) {
              const mediaText = (rule as any).media.mediaText;
              const breakpointMatch = mediaText?.match(/\(min-width: (\d+)px\)|@(\d+)/);
              if (breakpointMatch) {
                breakpointSet.add(mediaText);
              }
            }
          }
        } catch {
          // Skip cross-origin stylesheets
        }
      }

      return Array.from(breakpointSet);
    });

    return breakpoints;
  }

  /**
   * Measure layout shift (CLS - Cumulative Layout Shift)
   */
  async measureLayoutShift(): Promise<number> {
    const cls = await this.page.evaluate(() => {
      // This is a simplified check; real CLS measurement requires Web Vitals library
      let layoutShiftValue = 0;
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if ((entry as any).hadRecentInput) continue;
          layoutShiftValue += (entry as any).value;
        }
      });

      observer.observe({ type: 'layout-shift', buffered: true });

      return layoutShiftValue;
    });

    return cls;
  }

  /**
   * Check font loading strategy (FOUT/FOIT)
   */
  async checkFontLoading(): Promise<{
    fontFaceRules: number;
    fontLoadingStrategy: string;
  }> {
    const result = await this.page.evaluate(() => {
      let fontFaceCount = 0;
      let strategy = 'Unknown';

      const stylesheets = document.styleSheets;
      for (const stylesheet of stylesheets) {
        try {
          const rules = stylesheet.cssRules || stylesheet.rules;
          for (const rule of rules) {
            if ((rule as any).style && (rule as any).name === 'font-face') {
              fontFaceCount++;
            }
          }
        } catch {
          // Skip
        }
      }

      // Check for font-display property
      const fontDisplayValue = document.documentElement.style.fontDisplay || 'swap';
      strategy = `Font-display: ${fontDisplayValue}`;

      return {
        fontFaceCount,
        strategy,
      };
    });

    return {
      fontFaceRules: result.fontFaceCount,
      fontLoadingStrategy: result.strategy,
    };
  }
}
