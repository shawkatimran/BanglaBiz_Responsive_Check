# Report Sharing Guide

## Quick Start

After running tests, create a shareable bundle:

```bash
npm run report:bundle
```

This generates:
- `test-report-YYYY-MM-DD-[timestamp]/` — full bundle directory
- `test-report-YYYY-MM-DD-[timestamp].zip` — compressed archive (Windows)
- `index.html` — standalone landing page linking all reports

---

## Offline Sharing (Download & Email)

### 1. Bundle the reports
```bash
npm run report:bundle
```

### 2. Share the ZIP
- Send `test-report-[date]-[timestamp].zip` via email or file transfer
- Recipient extracts and opens `index.html` in a browser

### 3. Alternative: Direct folder
- Zip `playwright-report/` and `test-results/` manually
- Share via Dropbox, Google Drive, OneDrive, etc.

---

## Online Hosting (Public / Private)

### Option A: GitHub Pages (Free, Public)

1. Push reports to a branch:
```bash
git add playwright-report/ test-results/
git commit -m "Add test reports"
git push origin main  # or create a `gh-pages` branch
```

2. Enable GitHub Pages in repo settings (Settings → Pages → Source: main / gh-pages)

3. Access at: `https://yourusername.github.io/yourrepo/playwright-report/`

### Option B: GitHub Releases (Free, Private with Auth)

1. Create a release with zipped reports as an asset:
```bash
npm run report:bundle
# Then upload test-report-[date].zip as a release asset in GitHub
```

### Option C: Netlify (Free tier, Public)

1. Drag-and-drop the `report-bundle/` folder to [Netlify](https://netlify.com)
2. Get a public URL instantly (e.g., `https://[random-name].netlify.app`)

### Option D: Vercel (Free tier, Public)

1. Create a `vercel.json`:
```json
{
  "public": "playwright-report",
  "buildCommand": "npm test && npm run report:bundle"
}
```

2. Deploy:
```bash
npm install -g vercel
vercel
```

### Option E: AWS S3 + CloudFront (Pay-as-you-go)

```bash
# Install AWS CLI, then:
aws s3 sync playwright-report/ s3://your-bucket/reports/
aws s3 sync test-results/ s3://your-bucket/reports/test-results/
```

### Option F: Simple HTTP Server (Local Testing)

```bash
# Python 3
cd report-bundle
python -m http.server 8000

# Then open: http://localhost:8000/index.html
```

---

## Report Files Explained

| File | Format | Use |
|------|--------|-----|
| `playwright-report/index.html` | HTML | Full interactive Playwright report (screenshots, videos, traces) |
| `playwright-report/severity-summary.html` | HTML | Tests grouped by severity (critical/major/minor/trivial) |
| `test-results/results.json` | JSON | Machine-readable results for CI/CD integration |
| `test-results/results.xml` | JUnit XML | Jenkins, Azure DevOps, GitLab CI compatible format |
| `index.html` (in bundle root) | HTML | Landing page with links to all reports |

---

## Automation: Auto-bundle After Tests

Add to CI/CD pipeline (GitHub Actions example):

```yaml
name: Test & Bundle Report

on: push

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      
      - name: Install dependencies
        run: npm install && npx playwright install
      
      - name: Run tests
        run: npm test
      
      - name: Bundle report
        run: npm run report:bundle
      
      - name: Upload to artifacts
        uses: actions/upload-artifact@v3
        with:
          name: test-reports
          path: test-report-*/
      
      - name: Deploy to GitHub Pages (optional)
        uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./playwright-report
```

---

## Summary

- **Offline**: Use `npm run report:bundle` → ZIP → Share
- **Online**: GitHub Pages (free), Netlify (free tier), Vercel (free tier), or S3
- **CI/CD**: Auto-bundle after tests and upload artifacts

Need help with a specific hosting option?
