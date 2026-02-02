const fs = require('fs');
const path = require('path');

const RESULTS_PATH = path.resolve(process.cwd(), 'test-results', 'results.json');
const OUT_PATH = path.resolve(process.cwd(), 'playwright-report', 'severity-summary.html');

if (!fs.existsSync(RESULTS_PATH)) {
  console.error('No test results found at', RESULTS_PATH);
  process.exit(1);
}

const raw = fs.readFileSync(RESULTS_PATH, 'utf8');
let data;
try {
  data = JSON.parse(raw);
} catch (e) {
  console.error('Failed to parse results.json', e);
  process.exit(1);
}

// Generic traversal to collect nodes that look like test results (have title and annotations)
const collected = [];
function traverse(node) {
  if (!node || typeof node !== 'object') return;
  if (node.title && node.annotations) {
    collected.push(node);
  }
  for (const key of Object.keys(node)) {
    const child = node[key];
    if (Array.isArray(child)) {
      child.forEach(traverse);
    } else if (typeof child === 'object') {
      traverse(child);
    }
  }
}

traverse(data);

// group by severity
const groups = { critical: [], major: [], minor: [], trivial: [], unspecified: [] };
for (const t of collected) {
  const sevAnnot = (t.annotations || []).find((a) => (a.type || a.name || '').toLowerCase() === 'severity');
  const sev = sevAnnot ? String(sevAnnot.description || sevAnnot.value || '').toLowerCase() : '';
  if (sev === 'critical') groups.critical.push(t);
  else if (sev === 'major') groups.major.push(t);
  else if (sev === 'minor') groups.minor.push(t);
  else if (sev === 'trivial') groups.trivial.push(t);
  else groups.unspecified.push(t);
}

// Simple HTML output
const htmlParts = [];
htmlParts.push('<!doctype html><html><head><meta charset="utf-8"><title>Severity Summary</title>');
htmlParts.push('<style>body{font-family:Arial,Helvetica,sans-serif;padding:16px}h2{margin-top:24px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #ddd;padding:8px;text-align:left}th{background:#f4f4f4}</style>');
htmlParts.push('</head><body>');
htmlParts.push('<h1>Test Severity Summary</h1>');
htmlParts.push(`<p>Generated: ${new Date().toISOString()}</p>`);

for (const level of ['critical', 'major', 'minor', 'trivial', 'unspecified']) {
  const list = groups[level];
  htmlParts.push(`<h2>${level.toUpperCase()} (${list.length})</h2>`);
  if (list.length === 0) {
    htmlParts.push('<p>None</p>');
    continue;
  }
  htmlParts.push('<table><thead><tr><th>Title</th><th>Location</th><th>Outcome</th></tr></thead><tbody>');
  for (const t of list) {
    const title = (t.title || t.fullTitle || '').toString();
    const location = (t.location && (t.location.file || t.location)) || '';
    const outcome = t.ok === true ? 'passed' : t.ok === false ? 'failed' : (t.status || 'unknown');
    htmlParts.push(`<tr><td>${escapeHtml(title)}</td><td>${escapeHtml(String(location))}</td><td>${escapeHtml(outcome)}</td></tr>`);
  }
  htmlParts.push('</tbody></table>');
}

htmlParts.push('</body></html>');

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, htmlParts.join('\n'), 'utf8');
console.log('Severity summary written to', OUT_PATH);

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
