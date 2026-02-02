import TestUtils from './test-utils';

export default async function globalSetup() {
  // Ensure required directories exist before tests run
  TestUtils.ensureScreenshotDir();
  TestUtils.ensureTestResultsDir();
}
