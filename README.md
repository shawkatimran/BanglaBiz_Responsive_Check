# BanglaBiz Responsive UI Testing Suite

Comprehensive responsive UI automation for the BanglaBiz application using Playwright + TypeScript with the Page Object Model (POM) pattern.

---

## Quick Start

### Prerequisites
- Node.js 16+ and npm

### Installation
Open a terminal in the repository root and run:

```bash
npm install
npx playwright install
```

Notes:
- `npm install` installs dependencies including `@playwright/test`.
- `npx playwright install` downloads Playwright browser binaries.

---

## How to run tests

Run the full test suite (all configured projects / viewports):

```bash
npm test
```

Run tests in headed (visible) mode:

```bash
npm run test:headed
```

Open Playwright Test UI (interactive runner):

```bash
npm run test:ui
```

Debug tests with the Playwright inspector:

```bash
npm run test:debug
```

Run tests for a specific configured project (example: Chrome):

```bash
npm run test:chrome
```

---

## How to open the generated report

After a test run completes, the HTML report is generated in `playwright-report/`.

Open the report from the repo root:

```bash
npm run test:report
# or
npx playwright show-report playwright-report
```

Report artifacts:
- HTML: `playwright-report/index.html`
- JSON: `test-results/results.json`
- JUnit XML: `test-results/results.xml`

---

## Folder structure

```
BanglaBiz_Responsive_Check/
├── src/
│   ├── pages/              # Page Object Models (POM)
│   │   ├── BasePage.ts
│   │   ├── HomePage.ts
│   │   └── ResponsiveTestHelper.ts
│   ├── fixtures/           # Custom Playwright fixtures
│   │   └── test-fixtures.ts
│   └── utils/              # Test utilities (screenshots, results)
│       └── test-utils.ts
├── tests/                  # Playwright test suites (*.spec.ts)
├── playwright.config.ts    # Playwright configuration and viewport projects
├── package.json            # npm scripts and devDependencies
├── tsconfig.json           # TypeScript configuration
├── .gitignore
├── screenshots/            # Screenshots saved on failure
├── test-results/           # JSON / JUnit results
└── playwright-report/      # Generated HTML report
```

Key files:
- `playwright.config.ts` — viewport / project definitions and reporters.
- `tests/*.spec.ts` — test suites that run across projects.
- `src/pages/*` — POM classes encapsulating selectors and actions.
- `src/fixtures/test-fixtures.ts` — wires POM instances into tests.

---

## Organization & Practices

- Pattern: Page Object Model (POM) to separate test logic from page interactions.
- Assertions: Playwright `expect`.
- Reports: HTML + JSON + JUnit for CI integration.
- Viewports covered: Desktop (1920×1080), Laptop (1366×768), Tablet (768×1024), Mobile Large (414×896), Mobile Small (375×667).

---

## Useful commands

```bash
# install deps & browsers (only once)
npm install
npx playwright install

# run full suite
npm test

# view HTML report afterwards
npm run test:report
# or
npx playwright show-report playwright-report
```

---

If you'd like, I can now run the full test suite, generate the HTML report, and summarize any failures.

**Last updated:** February 2026
# BanglaBiz Responsive UI Testing Suite

A comprehensive responsive UI testing automation suite for the BanglaBiz application using **Playwright** with **TypeScript**, implementing the **Page Object Model (POM)** pattern.

## 🎯 Project Overview

This project performs full responsive (cross-device) UI testing across multiple screen sizes:
- **Desktop** – 1920×1080
- **Laptop** – 1366×768
- **Tablet** – 768×1024
- **Mobile Large** – 414×896
- **Mobile Small** – 375×667

## 📁 Project Structure

```
BanglaBiz_Responsive_Check/
├── src/
│   ├── pages/
│   │   ├── BasePage.ts              # Base class for all page objects
│   │   ├── HomePage.ts              # Home page object model
│   │   └── ResponsiveTestHelper.ts  # Helper class for responsive testing
│   ├── fixtures/
│   │   └── test-fixtures.ts         # Custom Playwright test fixtures
│   └── utils/
│       └── test-utils.ts            # Utility functions for testing
├── tests/
│   ├── layout.spec.ts               # Responsive layout tests
│   ├── interactive-elements.spec.ts # Button and interactive element tests
│   ├── responsive-css.spec.ts       # CSS and media query tests
│   └── viewport-behavior.spec.ts    # Viewport and device-specific tests
├── playwright.config.ts             # Playwright configuration
├── package.json                     # Project dependencies
├── tsconfig.json                    # TypeScript configuration
└── README.md                        # This file
```

## 🚀 Getting Started

### Prerequisites
- Node.js 16+ and npm/yarn
- Git (optional)

### Installation

1. **Install dependencies:**
```bash
npm install
```

2. **Install Playwright browsers:**
```bash
npx playwright install
```

## 🧪 Running Tests

### Run all tests across all viewports:
```bash
npm test
```

### Run tests in specific browsers:
```bash
npm run test:chrome     # Desktop and Laptop Chrome
npm run test:firefox    # Firefox browsers
npm run test:webkit     # Safari/WebKit
```

### Run tests in UI mode (interactive):
```bash
npm run test:ui
```

### Run tests in headed mode (see browser):
```bash
npm run test:headed
```

### Debug tests:
```bash
npm run test:debug
```

### View HTML report:
```bash
npm run test:report
```

## 📊 Test Coverage

The test suite includes:

### 1. **Layout Tests** (`layout.spec.ts`)
- Page load verification across viewports
- Semantic HTML structure validation
- Responsive layout verification (no horizontal scrolling)
- Header and footer visibility
- Image loading verification
- Viewport meta tag validation
- Text readability across devices

### 2. **Interactive Elements Tests** (`interactive-elements.spec.ts`)
- Touch target sizing (44×44px minimum)
- Button visibility and clickability
- Form input accessibility
- Touch gesture support
- Keyboard navigation
- Focus indicators

### 3. **CSS and Media Queries Tests** (`responsive-css.spec.ts`)
- Media query detection
- CSS breakpoint identification
- Font sizing validation
- Responsive image handling (srcset)
- Typography and contrast checking
- Layout stability (CLS measurement)

### 4. **Viewport Behavior Tests** (`viewport-behavior.spec.ts`)
- Viewport size detection
- Desktop/Laptop/Tablet/Mobile rendering
- Mobile optimization verification
- Element visibility across viewports
- Scrolling behavior
- Overlapping element detection

## 📈 Test Reports

### HTML Report
After running tests, a detailed HTML report is generated:
```bash
npm run test:report
```
Location: `playwright-report/index.html`

### Test Results
- **JSON**: `test-results/results.json`
- **JUnit XML**: `test-results/results.xml`
- **Console**: Direct terminal output

## 🔍 Test Fixtures

Custom fixtures are provided through `test-fixtures.ts`:
- `homePage` - HomePage instance
- `responsiveHelper` - ResponsiveTestHelper instance

Usage in tests:
```typescript
test('example test', async ({ homePage, responsiveHelper }) => {
  await homePage.navigateToHome();
  const dimensions = responsiveHelper.getViewportDimensions();
  // Your test logic
});
```

## 📝 Page Object Model

### BasePage
Base class containing common methods:
- Navigation and page loading
- Element visibility checks
- Text content retrieval
- Element interaction
- Screenshot capture
- Computed style inspection

### HomePage
Home page specific:
- Header validation
- Navigation menu checks
- Footer validation
- Image loading
- Content structure verification
- Semantic HTML validation

### ResponsiveTestHelper
Helper class for responsive testing:
- Viewport dimension detection
- Layout break detection
- Touch target verification
- Media query inspection
- Responsive image checking
- Font scaling analysis
- CSS breakpoint detection

## 🛠️ Configuration

### Viewport Configurations (playwright.config.ts)
```typescript
Desktop:      1920×1080
Laptop:       1366×768
Tablet:       768×1024 (iPad Pro)
Mobile Large: 414×896 (Pixel 5)
Mobile Small: 375×667 (iPhone SE)
```

### Test Settings
- **Parallel Execution**: Enabled by default
- **Retries**: 2 on CI, 0 locally
- **Timeout**: 30 seconds per test
- **Screenshots**: Only on failure
- **Videos**: Retained on failure
- **Traces**: On first retry

## 📚 Best Practices Used

✅ **Page Object Model (POM)** - Clean separation of test logic and page interactions
✅ **Responsive Testing** - Comprehensive viewport coverage
✅ **Semantic HTML** - Validates proper HTML structure
✅ **Touch Target Sizing** - WCAG compliance for mobile
✅ **Layout Stability** - CLS measurement for UX
✅ **Accessibility** - Keyboard navigation and focus indicators
✅ **Media Queries** - CSS breakpoint detection
✅ **Image Optimization** - Responsive image validation

## 🔗 Key Testing Areas

- ✅ Layout responsiveness across all viewports
- ✅ Image loading and optimization
- ✅ Font scaling and readability
- ✅ Touch target sizing for mobile
- ✅ Navigation accessibility
- ✅ Button and form visibility
- ✅ Media query application
- ✅ No horizontal scrolling
- ✅ Semantic HTML structure
- ✅ Keyboard navigation

## 🐛 Debugging

### Enable browser debugging:
```bash
npm run test:debug
```

### View test video on failure:
Videos are saved in `test-results/` folder

### Check screenshots:
Screenshots on failure are saved in `screenshots/` folder

## 📊 Performance Metrics Tracked

- **Cumulative Layout Shift (CLS)** - Layout stability
- **Font Sizing** - Min/max/average font sizes
- **Touch Targets** - Minimum 44×44px for mobile
- **Responsive Images** - srcset/sizes implementation
- **Overflow Detection** - Horizontal scrolling issues

## ✅ Test Assertions

Tests verify:
- Page loads successfully
- All viewports render correctly
- No layout breaks detected
- Touch targets are properly sized
- Images load without errors
- Navigation is accessible
- Text is readable
- Keyboard navigation works
- Focus indicators are visible
- CSS media queries are applied

## 🚀 Continuous Integration

The configuration is CI-ready:
- Runs in headless mode by default
- Retries on failure
- Generates multiple report formats
- Can be integrated with GitHub Actions, GitLab CI, etc.

### Example GitHub Actions workflow:
```yaml
- name: Install dependencies
  run: npm install && npx playwright install

- name: Run tests
  run: npm test

- name: Upload report
  uses: actions/upload-artifact@v2
  with:
    name: playwright-report
    path: playwright-report/
```

## 📞 Support

For issues or questions:
1. Check the test logs in the HTML report
2. Review the test output in console
3. Check `test-results/` for detailed results

## 📄 License

This project is proprietary testing code for BanglaBiz application.

---

**Created**: February 2026
**Framework**: Playwright v1.40.0+
**Language**: TypeScript
**Pattern**: Page Object Model
