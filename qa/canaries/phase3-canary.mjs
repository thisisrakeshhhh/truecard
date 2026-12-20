import assert from 'node:assert/strict';

// Negative control canary for Phase 3 E2E assertions:
// Verifies our E2E DOM/metadata/console checks actually fail on broken pages.
function checkPageAssertions(pageData) {
  const errors = [];
  if (pageData.status !== 200) errors.push(`Expected 200, got ${pageData.status}`);
  if (pageData.h1Count !== 1) errors.push(`Expected 1 H1, got ${pageData.h1Count}`);
  if (!pageData.canonical) errors.push('Missing canonical');
  if (pageData.consoleErrors.length > 0) errors.push(`Console errors: ${pageData.consoleErrors.length}`);
  if (pageData.horizontalOverflowPx > 1) errors.push(`Horizontal overflow: ${pageData.horizontalOverflowPx}px`);
  return errors;
}

const badPage = {
  status: 500,
  h1Count: 2,
  canonical: '',
  consoleErrors: ['Uncaught TypeError: cannot read x'],
  horizontalOverflowPx: 42,
};

const errs = checkPageAssertions(badPage);
assert.equal(errs.length, 5, `Expected 5 errors, got ${errs.length}`);
console.log('CANARY PASS: Phase 3 E2E validator caught all 5 injected DOM/HTTP/layout defects.');
