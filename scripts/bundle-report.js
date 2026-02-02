#!/usr/bin/env node

/**
 * Script to create a shareable bundle of test reports (offline / online)
 * Bundles: playwright-report/, test-results/, and a standalone index.html
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const rootDir = process.cwd();
const reportDir = path.join(rootDir, 'playwright-report');
const resultsDir = path.join(rootDir, 'test-results');
const bundleDir = path.join(rootDir, 'report-bundle');
const bundleName = `test-report-${new Date().toISOString().slice(0, 10)}-${Date.now()}`;
const bundlePath = path.join(rootDir, bundleName);

// Ensure report exists
if (!fs.existsSync(reportDir)) {
  console.error('No playwright-report found. Run "npm test" first.');
  process.exit(1);
}

// Create bundle directory
fs.mkdirSync(bundlePath, { recursive: true });

// Copy report files
console.log('Creating report bundle...');
copyRecursive(reportDir, path.join(bundlePath, 'playwright-report'));
if (fs.existsSync(resultsDir)) {
  copyRecursive(resultsDir, path.join(bundlePath, 'test-results'));
}

// Create a standalone index.html that links to the reports
const standaloneHtml = `<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>BanglaBiz Responsive UI Test Report</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; padding: 40px 20px; max-width: 900px; margin: 0 auto; }
    h1 { color: #333; }
    .meta { color: #666; font-size: 14px; margin: 20px 0; }
    .section { margin: 30px 0; padding: 20px; border: 1px solid #ddd; border-radius: 4px; }
    .section h2 { margin: 0 0 10px 0; color: #0066cc; }
    .section p { margin: 5px 0; }
    .button { display: inline-block; padding: 10px 20px; margin-top: 10px; background: #0066cc; color: white; text-decoration: none; border-radius: 4px; }
    .button:hover { background: #0052a3; }
  </style>
</head>
<body>
  <h1>BanglaBiz Responsive UI Test Report</h1>
  <p class="meta">Generated: <strong>${new Date().toISOString()}</strong></p>

  <div class="section">
    <h2>📊 Playwright HTML Report</h2>
    <p>Full detailed test results with screenshots, videos, and traces.</p>
    <a class="button" href="playwright-report/index.html">View Playwright Report</a>
  </div>

  <div class="section">
    <h2>🎯 Severity Summary</h2>
    <p>Tests grouped by severity level (critical, major, minor, trivial).</p>
    <a class="button" href="playwright-report/severity-summary.html">View Severity Report</a>
  </div>

  <div class="section">
    <h2>📄 Raw Results</h2>
    <p>Machine-readable test results for integration with CI/CD systems.</p>
    <ul>
      <li><a href="test-results/results.json">results.json</a> - JSON format</li>
      <li><a href="test-results/results.xml">results.xml</a> - JUnit XML format</li>
    </ul>
  </div>

  <div class="section">
    <h2>📋 About This Report</h2>
    <p>
      This bundle contains responsive UI tests for the BanglaBiz application across 5 viewports:
    </p>
    <ul>
      <li>Desktop (1920×1080)</li>
      <li>Laptop (1366×768)</li>
      <li>Tablet (768×1024)</li>
      <li>Mobile Large (414×896)</li>
      <li>Mobile Small (375×667)</li>
    </ul>
  </div>
</body>
</html>
`;

fs.writeFileSync(path.join(bundlePath, 'index.html'), standaloneHtml, 'utf8');
console.log('✓ Standalone index.html created');

// Create zip if available
const zipPath = `${bundlePath}.zip`;
try {
  execSync(`powershell -Command "Compress-Archive -Path '${bundlePath}' -DestinationPath '${zipPath}' -Force"`, {
    stdio: 'pipe',
  });
  console.log(`✓ Bundle zipped: ${zipPath}`);
} catch (e) {
  console.warn('⚠ Could not create zip (requires PowerShell or 7z). Bundle directory created instead.');
}

console.log(`\n✓ Report bundle created at: ${bundlePath}`);
console.log(`\nNext steps:`);
console.log(`  1. Open: ${path.join(bundlePath, 'index.html')}`);
console.log(`  2. Share: ${zipPath || bundlePath}`);
console.log(`  3. Online: Upload the bundle directory to a static hosting service (GitHub Pages, Netlify, Vercel, etc.)`);

// Helper: recursively copy directory
function copyRecursive(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  const files = fs.readdirSync(src);
  for (const file of files) {
    const srcFile = path.join(src, file);
    const destFile = path.join(dest, file);
    if (fs.statSync(srcFile).isDirectory()) {
      copyRecursive(srcFile, destFile);
    } else {
      fs.copyFileSync(srcFile, destFile);
    }
  }
}
