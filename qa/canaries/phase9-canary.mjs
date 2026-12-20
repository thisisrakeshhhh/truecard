import assert from 'node:assert/strict';

// Negative control canary for Phase 9 live parity & forbidden strings:
function checkLiveHtml(route, html, localTitle) {
  const issues = [];
  if (html.includes('Regulator-verified')) issues.push('FORBIDDEN_STRING');
  const m = html.match(/<title>([^<]+)<\/title>/i);
  if (!m || m[1] !== localTitle) issues.push('TITLE_MISMATCH');
  return issues;
}

const bad = checkLiveHtml('/in', '<title>Old</title><p>Regulator-verified</p>', 'New Title');
assert.deepEqual(bad, ['FORBIDDEN_STRING', 'TITLE_MISMATCH']);
console.log('CANARY PASS: Phase 9 live parity validator caught forbidden string and title mismatch.');
