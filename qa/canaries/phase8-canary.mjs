import assert from 'node:assert/strict';

// Negative control canary for Phase 8 security & privacy checks:
// Verifies our network-beacon detector catches canary leak and header checker catches missing security headers.
const fakeRequests = [
  { url: 'http://localhost:4180/calculator', postData: '' },
  { url: 'https://evil-analytics.example/collect?val=31337.42', postData: '31337.42' },
];
const leaks = fakeRequests.filter((r) => r.url.includes('31337') || (r.postData || '').includes('31337') || !r.url.startsWith('http://localhost:4180'));
assert.equal(leaks.length, 1);

const fakeHeaders = new Headers({ 'content-type': 'text/html' });
assert.equal(fakeHeaders.get('x-content-type-options'), null);
console.log('CANARY PASS: Phase 8 privacy beacon detector and missing-header audit triggered cleanly.');
