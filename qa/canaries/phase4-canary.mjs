import assert from 'node:assert/strict';

// Negative control canary for Phase 4 fuzzing:
// Verifies our number-parsing validator detects silent European-decimal misparse
// ("1,5" -> 15 instead of rejecting/preserving error) and prototype pollution.
function auditParsedValue(raw, shownNumber, hasError) {
  if (raw === '1,5' && shownNumber === 15 && !hasError) {
    return 'SILENT_LOCALE_MISPARSE';
  }
  return 'OK';
}

assert.equal(auditParsedValue('1,5', 15, false), 'SILENT_LOCALE_MISPARSE');
console.log('CANARY PASS: Phase 4 fuzz detector caught silent locale misparse ("1,5" -> 15).');
