import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Home Page Object Model
 * Contains selectors and methods specific to the home page
 */
export class HomePage extends BasePage {
  // Selectors
  readonly headerLogo = 'header img[alt*="logo"], header a[href="/"]';
  readonly navigationMenu = 'nav, [role="navigation"]';
  readonly mainContent = 'main, [role="main"], .main-content';
  readonly footer = 'footer';
  readonly heroSection = '[class*="hero"], [class*="banner"], .slide';
  readonly featureCards = '[class*="feature"], [class*="card"]';
  readonly buttons = 'button, [role="button"], a[class*="btn"]';
  readonly links = 'a[href]:not([href^="#"])';
  readonly images = 'img:not([src*="data:"])[src]';
  readonly forms = 'form';
  readonly inputs = 'input[type="text"], input[type="email"], input[type="password"], textarea, select';
  readonly heading = 'h1, h2, h3, h4, h5, h6';
  readonly paragraph = 'p';
  readonly sections = 'section, [class*="section"]';

  constructor(page: Page) {
    super(page);
  }

  /**
   * Navigate to home page
   */
  async navigateToHome() {
    await this.goto('/');
    await this.waitForPageLoad();
  }

  /**
   * Check if home page is loaded
   */
  async isHomePageLoaded(): Promise<boolean> {
    try {
      await this.waitForElement(this.mainContent);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Verify header is visible and contains logo
   */
  async isHeaderValid(): Promise<boolean> {
    const headerVisible = await this.isElementVisible('header, [role="banner"]');
    const logoExists = await this.elementExists(this.headerLogo);
    return headerVisible && logoExists;
  }

  /**
   * Verify navigation menu is present and structured correctly
   */
  async isNavigationValid(): Promise<boolean> {
    const navVisible = await this.isElementVisible(this.navigationMenu);
    const navItems = await this.getVisibleElements('nav a, [role="navigation"] a, [class*="nav"] a');
    return navVisible && navItems.length > 0;
  }

  /**
   * Get all navigation links
   */
  async getNavigationLinks(): Promise<string[]> {
    const navItems = await this.getVisibleElements('nav a, [role="navigation"] a, [class*="nav"] a');
    const links = [];
    for (const item of navItems) {
      const href = await item.getAttribute('href');
      if (href) {
        links.push(href);
      }
    }
    return links;
  }

  /**
   * Verify footer is present and contains essential information
   */
  async isFooterValid(): Promise<boolean> {
    const footerVisible = await this.isElementVisible(this.footer);
    const footerText = await this.getElementText(this.footer);
    return footerVisible && (footerText?.length ?? 0) > 0;
  }

  /**
   * Check if all images have loaded successfully
   */
  async areImagesLoaded(): Promise<boolean> {
    const images = await this.getVisibleElements(this.images);
    if (images.length === 0) return true;

    for (const img of images) {
      const complete = await img.evaluate((element: HTMLImageElement) => element.complete);
      const naturalWidth = await img.evaluate((element: HTMLImageElement) => element.naturalWidth);
      if (!complete || naturalWidth === 0) {
        return false;
      }
    }
    return true;
  }

  /**
   * Get total count of various page elements
   */
  async getPageElementStats(): Promise<{
    headings: number;
    paragraphs: number;
    links: number;
    buttons: number;
    images: number;
    forms: number;
    inputs: number;
  }> {
    return {
      headings: await this.page.locator(this.heading).count(),
      paragraphs: await this.page.locator(this.paragraph).count(),
      links: await this.page.locator(this.links).count(),
      buttons: await this.page.locator(this.buttons).count(),
      images: await this.page.locator(this.images).count(),
      forms: await this.page.locator(this.forms).count(),
      inputs: await this.page.locator(this.inputs).count(),
    };
  }

  /**
   * Verify page has proper semantic structure
   */
  async hasProperSemanticStructure(): Promise<boolean> {
    const hasHeader = await this.elementExists('header, [role="banner"]');
    const hasMain = await this.elementExists('main, [role="main"]');
    const hasFooter = await this.elementExists('footer, [role="contentinfo"]');
    const hasNav = await this.elementExists('nav, [role="navigation"]');
    return hasHeader && hasMain && hasFooter && hasNav;
  }

  /**
   * Check if page layout is responsive - check for no horizontal overflow
   */
  async isLayoutResponsive(): Promise<boolean> {
    const hasHorizontalScroll = await this.page.evaluate(() => {
      return window.innerWidth < document.documentElement.scrollWidth;
    });
    return !hasHorizontalScroll;
  }

  /**
   * Get all sections on the page
   */
  async getAllSections(): Promise<{ text: string; height: number }[]> {
    const sections = await this.getVisibleElements(this.sections);
    const sectionData = [];

    for (const section of sections) {
      const text = await section.textContent();
      const box = await section.boundingBox();
      if (text && box) {
        sectionData.push({
          text: text.substring(0, 50),
          height: box.height,
        });
      }
    }

    return sectionData;
  }

  /**
   * Verify text readability - check font sizes are appropriate
   */
  async hasProperTextReadability(): Promise<boolean> {
    const headings = await this.getVisibleElements(this.heading);
    const paragraphs = await this.getVisibleElements(this.paragraph);

    let validHeadings = 0;
    for (const heading of headings) {
      const fontSize = await this.page.evaluate((el) => {
        return parseInt(window.getComputedStyle(el).fontSize);
      }, heading);
      if (fontSize >= 14) validHeadings++;
    }

    let validParagraphs = 0;
    for (const para of paragraphs) {
      const fontSize = await this.page.evaluate((el) => {
        return parseInt(window.getComputedStyle(el).fontSize);
      }, para);
      if (fontSize >= 12) validParagraphs++;
    }

    return (
      (validHeadings === 0 || validHeadings === headings.length) &&
      (validParagraphs === 0 || validParagraphs === paragraphs.length)
    );
  }

  /**
   * Check button clickability and size
   */
  async areButtonsClickable(): Promise<boolean> {
    const buttons = await this.getVisibleElements(this.buttons);

    for (const button of buttons) {
      const box = await button.boundingBox();
      if (!box || box.width < 44 || box.height < 44) {
        // Minimum touch target size is 44x44px
        return false;
      }
    }

    return buttons.length > 0;
  }

  /**
   * Get meta viewport tag content
   */
  async getMetaViewport(): Promise<string | null> {
    return await this.page.locator('meta[name="viewport"]').getAttribute('content');
  }
}
