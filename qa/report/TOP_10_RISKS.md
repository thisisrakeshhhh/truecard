# Top 10 Risks — TrueCard QA Audit

1. **[S1] Gate bypass in check-no-todo: "TBD" was NOT caught** (`scripts/check-no-todo.mjs`)
   - Expected: Build gate failure
   - Actual: Gate passed (0 errors)
2. **[S1] Gate bypass in check-no-todo: "coming_soon" was NOT caught** (`scripts/check-no-todo.mjs`)
   - Expected: Build gate failure
   - Actual: Gate passed (0 errors)
3. **[S1] Silent misparse of European decimal comma ("1,5" becomes "15" with no error)** (`/calculator`)
   - Expected: reject or show format warning
   - Actual: value became "15" silently
4. **[S2] axe-core color-contrast (serious) at 320px light** (`/about`)
   - Expected: 0 violations
   - Actual: 3 nodes: <p class="mt-2 text-xs text-slate-500 dark:text-slate-400">Last updated: <!-- -->December 12, 2026</p>
5. **[S2] axe-core color-contrast (serious) at 320px light** (`/privacy-policy`)
   - Expected: 0 violations
   - Actual: 1 nodes: <p class="mt-2 text-xs text-slate-500 dark:text-slate-400">Last updated: <!-- -->December 12, 2026</p>
6. **[S2] axe-core color-contrast (serious) at 1280px light** (`/about`)
   - Expected: 0 violations
   - Actual: 3 nodes: <p class="mt-2 text-xs text-slate-500 dark:text-slate-400">Last updated: <!-- -->December 12, 2026</p>
7. **[S2] axe-core color-contrast (serious) at 1280px light** (`/privacy-policy`)
   - Expected: 0 violations
   - Actual: 1 nodes: <p class="mt-2 text-xs text-slate-500 dark:text-slate-400">Last updated: <!-- -->December 12, 2026</p>
8. **[S2] Worst 4x-CPU interaction > 200ms on /in** (`/in`)
   - Expected: <= 200ms
   - Actual: 232ms
9. **[S2] Uncaught exception when web storage is blocked** (`/calculator`)
   - Expected: 0 pageerror
   - Actual: Error: QA blocked localStorage
10. **[S2] Uncaught exception when web storage is blocked** (`/in`)
   - Expected: 0 pageerror
   - Actual: Error: QA blocked localStorage; Error: QA blocked localStorage
