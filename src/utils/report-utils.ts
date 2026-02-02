import type { TestInfo } from '@playwright/test';

export type Severity = 'critical' | 'major' | 'minor' | 'trivial';

/**
 * Annotate a test with a severity level.
 * This pushes a `severity` annotation into Playwright's TestInfo so it is
 * emitted into JSON reporter output and can be consumed by custom report generators.
 */
export function annotateSeverity(testInfo: TestInfo, severity: Severity) {
  testInfo.annotations.push({ type: 'severity', description: severity });
}

export default { annotateSeverity };
