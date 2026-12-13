# Refactoring notes: CS360 Assignment 6

Branch: `refactor/maintenance-report`. Line numbers refer to the starter code on `main`.

## Method

1. Saved the lint, test and CLI output (`evidence/before/`).
2. Added 7 characterization tests (`test/behavior.test.js`) and ran them against the original code.
3. Made one commit per refactor. After each, ran the tests, the linter and a `diff` of the report against the baseline.
4. Saved the final output (`evidence/after/`).

## Smells and refactors

### RF-01: Duplicated logic
- **Evidence:** `src/format.js` lines 2–9 and `src/week.js` lines 6–13 both parse two dates, check for `NaN` and convert milliseconds to hours. ESLint: `no-magic-numbers` 3600000 (`format.js:9`, `week.js:13`).
- **Refactor:** Extract Function. `elapsedHours()` in `src/date.js` is used by `hoursSince` and `isOverdueFor`. An invalid date gives `NaN` through normal arithmetic, so the separate checks are no longer needed.
- **Benefit:** Date conversion has one place to test and fix. Each caller keeps its own rule (`hoursSince` rounds down and never goes below 0).

### RF-02: Long function
- **Evidence:** `buildMaintenanceReport`, `src/report.js` lines 28–118. ESLint: 81 lines (max 40), 44 statements (max 18), complexity 17 (max 6).
- **Refactor:** Extract Function into counting (`countRequests`), priority (`prioritize`, renamed in RF-04), sorting (`compareEntries`) and formatting (`formatSummary`, `formatEntry`).
- **Benefit:** Each step can be read and changed on its own, and the main function shows the whole flow. The data is now traversed twice (entries and counts), which is negligible at this size.

### RF-03: Hard-coded policy values
- **Evidence:** `src/report.js` lines 4–10 (status ranks), 12–26 (labels), 68 (72 h), 70 (24 h), 79 (priority ranks); `src/week.js` line 13 (24 h).
- **Refactor:** Replace Magic Number with Symbolic Constant. All thresholds, ranks and labels are in `src/policy.js`. The `if` chains for status labels and counters became table lookups.
- **Benefit:** A policy change is made in one file. The overdue and medium-priority thresholds are separate constants because they are separate rules that happen to share a value.

### RF-04: Unclear names and nested branching
- **Evidence:** `src/report.js` `d` (line 33), `n` (line 34), `x` (line 65), `st` (line 12), priority branches (lines 66–74), nested ternary (line 79); `src/week.js` `a`, `b` (lines 6–7).
- **Refactor:** Rename to domain names (`entries`, `total`, `priority`, `status`, `ageHours`, `request`) and add the predicates `isHighPriority` and `isMediumPriority`, used by `priorityOf` with early returns. `a` and `b` disappeared in RF-01.
- **Benefit:** The priority rule reads as a sentence and can be changed without touching the rest of the report.

## Result

| Check | Before | After |
|---|---|---|
| ESLint warnings | 9 | 0 |
| Tests | 4 pass | 11 pass (4 starter + 7 added) |
| Sample report | baseline | identical |

The starter tests and `eslint.config.js` are unchanged, and no lint rule is disabled. Unknown statuses are still counted in the total only and labelled "Open". This looks questionable, but changing it would change behavior, so it is kept and covered by a test.
