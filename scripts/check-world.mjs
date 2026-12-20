import fs from 'node:fs';
import path from 'node:path';

const BANNED_PATTERNS = [
  /\bTODO\b/i,
  /\bTBD\b/i,
  /coming\s+soon/i,
  /\[insert/i,
  /\blorem\b/i,
  /[\u{1F1E6}-\u{1F1FF}]{2}/u,
];

export function isBareHomepageUrl(rawUrl) {
  if (typeof rawUrl !== 'string' || rawUrl.trim() === '') {
    return true;
  }
  let parsed;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return true;
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return true;
  }
  if (parsed.search && parsed.search.length > 1) {
    return false;
  }
  const pathname = parsed.pathname || '/';
  if (pathname === '/' || pathname === '') {
    return true;
  }
  return /^\/(index\.(html?|php|aspx?)|[a-z]{2}(-[a-z]{2})?)\/?$/i.test(
    pathname,
  );
}

function isValidHttpUrl(rawUrl) {
  if (typeof rawUrl !== 'string' || rawUrl.trim() === '') return false;
  try {
    const u = new URL(rawUrl.trim());
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

export function validateWorldDirectory(
  worldDir,
  { checkAll = false } = {},
) {
  if (!fs.existsSync(worldDir)) {
    return { checkedCount: 0, errors: [] };
  }

  const dataFiles = fs
    .readdirSync(worldDir)
    .filter((f) => f.endsWith('.json') && !f.endsWith('.claims.json'))
    .sort();

  const errors = [];
  const seenTitles = new Map();
  const seenCodes = new Map();
  let checkedCount = 0;

  for (const file of dataFiles) {
    const raw = fs.readFileSync(path.join(worldDir, file), 'utf8');
    const data = JSON.parse(raw);
    const status = data.status || 'draft';

    if (!checkAll && status !== 'published') {
      continue;
    }

    checkedCount += 1;
    const code = String(data.code || file.replace(/\.json$/, '')).toLowerCase();
    const title = String(data.title || '');
    const description = String(data.description || '');

    // 1. Claims file checks: verified=true, non-empty sourceUrl, not bare homepage
    const claimsPath = path.join(worldDir, `${code}.claims.json`);
    const claimIdSet = new Set();
    if (!fs.existsSync(claimsPath)) {
      errors.push(`${file}: missing claims file ${code}.claims.json`);
    } else {
      const claimsRaw = fs.readFileSync(claimsPath, 'utf8');
      const claims = JSON.parse(claimsRaw);

      if (!Array.isArray(claims) || claims.length === 0) {
        errors.push(`${file}: claims file is empty`);
      } else {
        for (const c of claims) {
          if (typeof c.id === 'string' && c.id.trim() !== '') {
            claimIdSet.add(c.id.trim());
          }
        }
        const unverified = claims.filter((c) => c.verified !== true);
        if (unverified.length > 0) {
          errors.push(
            `${file}: ${unverified.length} claim(s) have verified !== true`,
          );
        }

        const missingSource = claims.filter(
          (c) => typeof c.sourceUrl !== 'string' || c.sourceUrl.trim() === '',
        );
        if (missingSource.length > 0) {
          errors.push(
            `${file}: ${missingSource.length} claim(s) have an empty sourceUrl`,
          );
        }

        const bareHomepageClaims = claims.filter(
          (c) =>
            typeof c.sourceUrl === 'string' &&
            c.sourceUrl.trim() !== '' &&
            isBareHomepageUrl(c.sourceUrl),
        );
        if (bareHomepageClaims.length > 0) {
          errors.push(
            `${file}: ${bareHomepageClaims.length} claim(s) use a bare homepage URL`,
          );
        }
      }

      for (const pattern of BANNED_PATTERNS) {
        if (pattern.test(claimsRaw)) {
          errors.push(
            `${code}.claims.json: contains banned string matching ${pattern}`,
          );
        }
      }
    }

    // 2. Minimum 3 distinct official links
    const linkSet = new Set();
    const candidateLinks = [
      data.centralBank?.officialUrl,
      data.centralBank?.policyRatePageUrl,
      ...(Array.isArray(data.consumerCreditRegulators)
        ? data.consumerCreditRegulators.map((r) => r.url)
        : []),
      ...(Array.isArray(data.complaintsBodies)
        ? data.complaintsBodies.map((c) => c.url)
        : []),
      ...(Array.isArray(data.keyLaws) ? data.keyLaws.map((l) => l.url) : []),
      ...(Array.isArray(data.consumerGuides)
        ? data.consumerGuides.map((g) => g.url)
        : []),
    ];
    for (const u of candidateLinks) {
      if (isValidHttpUrl(u)) {
        linkSet.add(u.trim());
      }
    }
    if (linkSet.size < 3) {
      errors.push(
        `${file}: has ${linkSet.size} official link(s) (minimum 3 required)`,
      );
    }

    // 3. Missing complaints route
    const complaints = Array.isArray(data.complaintsBodies)
      ? data.complaintsBodies
      : [];
    const validComplaints = complaints.filter(
      (c) => c.name && c.name.trim() !== '' && isValidHttpUrl(c.url),
    );
    if (validComplaints.length === 0) {
      errors.push(
        `${file}: missing complaints route (need at least 1 complaintsBody with valid url)`,
      );
    }

    // 4. Banned strings (including flag emojis)
    for (const pattern of BANNED_PATTERNS) {
      if (pattern.test(raw)) {
        errors.push(`${file}: contains banned string matching ${pattern}`);
      }
    }

    // 5. Duplicate title / slug (code)
    if (seenTitles.has(title)) {
      errors.push(
        `${file}: duplicate title "${title}" (already used in ${seenTitles.get(title)})`,
      );
    } else {
      seenTitles.set(title, file);
    }

    if (seenCodes.has(code)) {
      errors.push(
        `${file}: duplicate code/slug "${code}" (already used in ${seenCodes.get(code)})`,
      );
    } else {
      seenCodes.set(code, file);
    }

    // 6. Title <= 60, description <= 155
    if (title.length === 0 || title.length > 60) {
      errors.push(`${file}: title length ${title.length} (must be 1..60)`);
    }
    if (description.length === 0 || description.length > 155) {
      errors.push(
        `${file}: description length ${description.length} (must be 1..155)`,
      );
    }

    // 7. FAQ-to-claim linkage: every FAQ must reference at least one valid claimId
    const faqs = Array.isArray(data.faqs) ? data.faqs : [];
    faqs.forEach((faq, idx) => {
      const refs = [];
      if (typeof faq.claimId === 'string' && faq.claimId.trim() !== '') {
        refs.push(faq.claimId.trim());
      }
      if (Array.isArray(faq.claimIds)) {
        for (const id of faq.claimIds) {
          if (typeof id === 'string' && id.trim() !== '') {
            refs.push(id.trim());
          }
        }
      }
      if (refs.length === 0) {
        errors.push(
          `${file}: FAQ #${idx + 1} ("${String(faq.question || '').slice(0, 40)}") is missing a claimId reference`,
        );
      } else if (claimIdSet.size > 0) {
        const missing = refs.filter((id) => !claimIdSet.has(id));
        if (missing.length > 0) {
          errors.push(
            `${file}: FAQ #${idx + 1} references unknown claimId(s): ${missing.join(', ')}`,
          );
        }
      }
    });
  }

  return { checkedCount, errors };
}

// CLI entrypoint
if (
  process.argv[1] &&
  path.resolve(process.argv[1]) ===
    path.resolve(
      new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'),
    )
) {
  const args = process.argv.slice(2);
  const checkAll = args.includes('--all');
  const dirArgIdx = args.indexOf('--dir');
  const targetDir =
    dirArgIdx !== -1 && args[dirArgIdx + 1]
      ? path.resolve(args[dirArgIdx + 1])
      : path.resolve('data/world');

  const { checkedCount, errors } = validateWorldDirectory(targetDir, {
    checkAll,
  });

  if (errors.length > 0) {
    console.error(`check-world FAILED (${errors.length} error(s)):`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(
    `check-world PASSED: Validated ${checkedCount} published country file(s) in ${path.basename(targetDir)}.`,
  );

  if (args.includes('--prune-empty') && checkedCount === 0) {
    const outRegHtml = path.resolve('out', 'regulators.html');
    const outRegTxt = path.resolve('out', 'regulators.txt');
    const outRegDir = path.resolve('out', 'regulators');
    for (const p of [outRegHtml, outRegTxt]) {
      if (fs.existsSync(p)) fs.rmSync(p, { force: true });
    }
    if (fs.existsSync(outRegDir)) {
      fs.rmSync(outRegDir, { recursive: true, force: true });
    }
    console.log(
      'check-world: Pruned out/regulators* (0 published countries; /regulators will return 404).',
    );
  }
}
