import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';

export function assertLocalOnlyEnv(env = process.env) {
  const blockedFlags = ['CI', 'GITHUB_ACTIONS', 'CF_PAGES', 'VERCEL'];
  for (const flag of blockedFlags) {
    const val = env[flag];
    if (val && String(val).toLowerCase() !== 'false' && String(val) !== '0') {
      throw new Error(
        `verify-world refused to run: detected ${flag}=${val}. This tool is local-only and must never run in CI or deployment builds.`,
      );
    }
  }
  if (env.NODE_ENV === 'production') {
    throw new Error(
      'verify-world refused to run: NODE_ENV=production is set. This tool is local-only.',
    );
  }
}

export function openInDefaultBrowser(url) {
  if (typeof url !== 'string' || !/^https?:\/\//i.test(url.trim())) {
    return false;
  }
  const cleanUrl = url.trim();
  try {
    if (process.platform === 'win32') {
      const child = spawn('cmd', ['/c', 'start', '', cleanUrl], {
        detached: true,
        stdio: 'ignore',
      });
      child.unref();
      return true;
    }
    const opener = process.platform === 'darwin' ? 'open' : 'xdg-open';
    const child = spawn(opener, [cleanUrl], {
      detached: true,
      stdio: 'ignore',
    });
    child.unref();
    return true;
  } catch {
    return false;
  }
}

export function applyClaimDecision(
  claim,
  decision,
  {
    todayIso = new Date().toISOString().slice(0, 10),
    newText = '',
    newUrl = '',
    newSection = '',
  } = {},
) {
  const next = { ...claim };
  const action = String(decision || '').trim().toLowerCase();

  switch (action) {
    case 'y':
      next.verified = true;
      next.checkedOn = todayIso;
      if (next.note === 'rejected') {
        delete next.note;
      }
      return next;
    case 'n':
      next.verified = false;
      next.checkedOn = null;
      next.note = 'rejected';
      return next;
    case 'e':
      if (newText.trim() !== '') {
        next.claim = newText.trim();
      }
      next.verified = false;
      next.checkedOn = null;
      return next;
    case 'u':
      if (newUrl.trim() !== '') {
        next.sourceUrl = newUrl.trim();
      }
      if (newSection.trim() !== '') {
        next.sourceSection = newSection.trim();
      }
      next.verified = false;
      next.checkedOn = null;
      return next;
    case 's':
    default:
      return next;
  }
}

export function updateMatchingCountryText(countryData, claimId, replacementText) {
  if (!countryData || !replacementText || replacementText.trim() === '') {
    return { data: countryData, updatedCount: 0 };
  }
  const text = replacementText.trim();
  const next = structuredClone(countryData);
  let updatedCount = 0;

  if (Array.isArray(next.consumerProtections)) {
    for (const item of next.consumerProtections) {
      if (item.claimId === claimId) {
        item.summary = text;
        updatedCount += 1;
      }
    }
  }
  if (next.pricingNote && next.pricingNote.claimId === claimId) {
    next.pricingNote.summary = text;
    updatedCount += 1;
  }
  if (Array.isArray(next.faqs)) {
    for (const faq of next.faqs) {
      const matchesSingle = faq.claimId === claimId;
      const matchesList =
        Array.isArray(faq.claimIds) && faq.claimIds.includes(claimId);
      if (matchesSingle || matchesList) {
        faq.answer = text;
        updatedCount += 1;
      }
    }
  }

  return { data: next, updatedCount };
}

export function canMarkPublishable(claims) {
  return (
    Array.isArray(claims) &&
    claims.length > 0 &&
    claims.every((c) => c.verified === true && c.note !== 'rejected')
  );
}

async function main() {
  assertLocalOnlyEnv();

  const args = process.argv.slice(2);
  const noOpen = args.includes('--no-open');
  const codeArg = args.find((a) => !a.startsWith('-'));

  if (!codeArg) {
    console.error('Usage: npm run verify:world -- <COUNTRY_CODE>');
    console.error('Example: npm run verify:world -- IN');
    process.exit(1);
  }

  const code = codeArg.trim().toLowerCase();
  const worldDir = path.resolve('data', 'world');
  const dataPath = path.join(worldDir, `${code}.json`);
  const claimsPath = path.join(worldDir, `${code}.claims.json`);

  if (!fs.existsSync(claimsPath) || !fs.existsSync(dataPath)) {
    console.error(`Country files not found for "${codeArg}" in ${worldDir}`);
    process.exit(1);
  }

  let countryData = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  const claims = JSON.parse(fs.readFileSync(claimsPath, 'utf8'));
  const todayIso = new Date().toISOString().slice(0, 10);

  const unverifiedIndices = claims
    .map((c, idx) => (c.verified === true ? -1 : idx))
    .filter((idx) => idx !== -1);

  if (unverifiedIndices.length === 0) {
    console.log(
      `All ${claims.length} claim(s) for ${countryData.code} (${countryData.name}) are already verified.`,
    );
  } else {
    const rl = readline.createInterface({ input, output });
    try {
      for (const idx of unverifiedIndices) {
        let doneWithClaim = false;
        while (!doneWithClaim) {
          const claim = claims[idx];
          console.log('\n------------------------------------------------------------');
          console.log(`Claim ID:      ${claim.id}`);
          console.log(`Claim Text:    ${claim.claim}`);
          console.log(`Source URL:    ${claim.sourceUrl || '(empty)'}`);
          console.log(`Section:       ${claim.sourceSection || '(none)'}`);

          if (!noOpen && claim.sourceUrl) {
            openInDefaultBrowser(claim.sourceUrl);
          }

          const answer = (
            await rl.question(
              '[y] supports  [n] does not  [e] edit text  [s] skip  [u] set URL > ',
            )
          )
            .trim()
            .toLowerCase();

          if (answer === 'y') {
            claims[idx] = applyClaimDecision(claim, 'y', { todayIso });
            doneWithClaim = true;
          } else if (answer === 'n') {
            claims[idx] = applyClaimDecision(claim, 'n');
            doneWithClaim = true;
          } else if (answer === 's') {
            doneWithClaim = true;
          } else if (answer === 'e') {
            const correctedClaim = await rl.question(
              'Enter corrected claim text (leave blank to keep current): ',
            );
            claims[idx] = applyClaimDecision(claim, 'e', {
              newText: correctedClaim,
            });
            const matchingDataText = await rl.question(
              `Enter matching text for ${code}.json items referencing "${claim.id}" (leave blank to skip): `,
            );
            if (matchingDataText.trim() !== '') {
              const res = updateMatchingCountryText(
                countryData,
                claim.id,
                matchingDataText,
              );
              countryData = res.data;
              console.log(
                `Updated ${res.updatedCount} matching item(s) in ${code}.json.`,
              );
            }
            console.log(
              'Claim updated with verified=false. Confirm [y] now or [s] to review later.',
            );
          } else if (answer === 'u') {
            const nextUrl = await rl.question('Enter new source URL: ');
            const nextSection = await rl.question(
              'Enter source section (optional): ',
            );
            claims[idx] = applyClaimDecision(claim, 'u', {
              newUrl: nextUrl,
              newSection: nextSection,
            });
            console.log(
              'Source URL updated with verified=false. Re-opening for confirmation.',
            );
          } else {
            console.log('Unrecognized choice. Please enter y, n, e, s, or u.');
          }
        }
      }
    } finally {
      rl.close();
    }
  }

  fs.writeFileSync(claimsPath, `${JSON.stringify(claims, null, 2)}\n`, 'utf8');

  const verifiedCount = claims.filter((c) => c.verified === true).length;
  const rejectedClaims = claims.filter((c) => c.note === 'rejected');
  const skippedCount = claims.length - verifiedCount - rejectedClaims.length;

  console.log('\n==================== VERIFICATION SUMMARY ====================');
  console.log(`Country:  ${countryData.code} — ${countryData.name}`);
  console.log(`Verified: ${verifiedCount} / ${claims.length}`);
  console.log(`Skipped:  ${skippedCount}`);
  console.log(`Rejected: ${rejectedClaims.length}`);

  if (rejectedClaims.length > 0) {
    console.log('\nREJECTED:');
    for (const rc of rejectedClaims) {
      console.log(`  - [${rc.id}] ${rc.claim} (${rc.sourceUrl})`);
    }
  }

  if (!canMarkPublishable(claims)) {
    countryData.status = 'draft';
    countryData.updated = todayIso;
    fs.writeFileSync(
      dataPath,
      `${JSON.stringify(countryData, null, 2)}\n`,
      'utf8',
    );
    console.log(
      `\nREFUSED TO PUBLISH: ${countryData.code} stays status="draft" because ${claims.length - verifiedCount} claim(s) are not verified.`,
    );
    return;
  }

  const rlPublish = readline.createInterface({ input, output });
  try {
    const pubAnswer = (
      await rlPublish.question(
        `\nAll ${claims.length} claims are verified! Mark ${countryData.code} as status="published"? [y/N] > `,
      )
    )
      .trim()
      .toLowerCase();
    if (pubAnswer === 'y') {
      countryData.status = 'published';
      countryData.updated = todayIso;
      console.log(`${countryData.code} marked status="published".`);
    } else {
      console.log(`${countryData.code} kept as status="${countryData.status}".`);
    }
  } finally {
    rlPublish.close();
  }

  fs.writeFileSync(dataPath, `${JSON.stringify(countryData, null, 2)}\n`, 'utf8');
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) ===
    path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'))
) {
  main().catch((err) => {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  });
}
