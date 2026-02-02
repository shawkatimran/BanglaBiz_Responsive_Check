import { Page, Locator } from '@playwright/test';

/**
 * Base Page class that all page objects inherit from
 * Contains common methods and properties
 */
export class BasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  /**
   * Navigate to a specific URL
   */
  async goto(url: string = '/') {
    await this.page.goto(url);
  }

  /**
   * Wait for page to load
   */
  async waitForPageLoad() {
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Get the page title
   */
  async getPageTitle(): Promise<string> {
    return await this.page.title();
  }

  /**
   * Get current URL
   */
  async getCurrentURL(): Promise<string> {
    return this.page.url();
  }

  /**
   * Take a screenshot for responsive testing
   */
  async takeScreenshot(name: string) {
    const viewportSize = this.page.viewportSize();
    const filename = `${name}-${viewportSize?.width}x${viewportSize?.height}.png`;
    await this.page.screenshot({ path: `screenshots/${filename}`, fullPage: true });
  }

  /**
   * Get viewport size
   */
  getViewportSize(): { width: number; height: number } | null {
    return this.page.viewportSize();
  }

  /**
   * Check if element is visible
   */
  async isElementVisible(selector: string): Promise<boolean> {
    try {
      return await this.page.locator(selector).isVisible();
    } catch {
      return false;
    }
  }

  /**
   * Check if element exists in DOM
   */
  async elementExists(selector: string): Promise<boolean> {
    return (await this.page.locator(selector).count()) > 0;
  }

  /**
   * Get element text
   */
  async getElementText(selector: string): Promise<string> {
    return await this.page.locator(selector).textContent();
  }

  /**
   * Click on element
   */
  async clickElement(selector: string) {
    await this.page.locator(selector).click();
  }

  /**
   * Fill input field
   */
  async fillInput(selector: string, text: string) {
    await this.page.locator(selector).fill(text);
  }

  /**
   * Wait for element to be visible
   */
  async waitForElement(selector: string) {
    await this.page.locator(selector).waitFor({ state: 'visible' });
  }

  /**
   * Get all visible elements by selector
   */
  async getVisibleElements(selector: string): Promise<Locator[]> {
    const locators = await this.page.locator(selector).all();
    const visibleLocators = [];

    for (const locator of locators) {
      if (await locator.isVisible()) {
        visibleLocators.push(locator);
      }
    }

    return visibleLocators;
  }

  /**
   * Check if elements are aligned properly (responsive testing)
   */
  async checkElementsAlignment(selector: string): Promise<boolean> {
    const elements = await this.getVisibleElements(selector);
    if (elements.length === 0) return false;

    for (const element of elements) {
      const boundingBox = await element.boundingBox();
      if (!boundingBox || boundingBox.width === 0 || boundingBox.height === 0) {
        return false;
      }
    }
    return true;
  }

  /**
   * Get computed style of element
   */
  async getComputedStyle(selector: string, property: string): Promise<string> {
    return await this.page.evaluate(
      ({ sel, prop }) => {
        const element = document.querySelector(sel);
        return element ? getComputedStyle(element).getPropertyValue(prop) : '';
      },
      { sel: selector, prop: property }
    );
  }
}
