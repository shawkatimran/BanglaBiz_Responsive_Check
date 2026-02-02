import fs from 'fs';
import path from 'path';

/**
 * Utility functions for test execution and reporting
 */

export class TestUtils {
  /**
   * Create screenshot directory if it doesn't exist
   */
  static ensureScreenshotDir() {
    const screenshotDir = path.join(process.cwd(), 'screenshots');
    if (!fs.existsSync(screenshotDir)) {
      fs.mkdirSync(screenshotDir, { recursive: true });
    }
  }

  /**
   * Create test results directory if it doesn't exist
   */
  static ensureTestResultsDir() {
    const resultsDir = path.join(process.cwd(), 'test-results');
    if (!fs.existsSync(resultsDir)) {
      fs.mkdirSync(resultsDir, { recursive: true });
    }
  }

  /**
   * Generate test summary report
   */
  static generateTestSummary(results: any) {
    const summary = {
      timestamp: new Date().toISOString(),
      totalTests: results.stats?.expected || 0,
      passed: results.stats?.passes || 0,
      failed: results.stats?.failures || 0,
      skipped: results.stats?.skipped || 0,
      duration: results.stats?.duration || 0,
      suites: results.suites || [],
    };

    return summary;
  }

  /**
   * Parse and format test results for console output
   */
  static formatTestResults(results: any): string {
    let output = '\n========== TEST SUMMARY ==========\n';

    if (results.stats) {
      output += `Total Tests: ${results.stats.expected || 0}\n`;
      output += `Passed: ${results.stats.passes || 0}\n`;
      output += `Failed: ${results.stats.failures || 0}\n`;
      output += `Skipped: ${results.stats.skipped || 0}\n`;
      output += `Duration: ${((results.stats.duration || 0) / 1000).toFixed(2)}s\n`;
    }

    output += '==================================\n\n';

    return output;
  }
}

export default TestUtils;
