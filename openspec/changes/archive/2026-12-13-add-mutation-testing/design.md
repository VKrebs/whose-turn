# Design

## Context

`just ci` runs Prettier, ESLint, `tsc` and Vitest (ADR 0002); Fonderie's CI runs `mise install` then `mise exec -- just ci` on a single-commit checkout. A probe run of StrykerJS 10.1.1 on `src/lib/turns/assignee.ts` took 34 seconds and scored 89.71% (61 killed, 7 survived, 19 compile errors set aside by the TypeScript checker). Survivors: six error-message literals and the error's `name` (`StringLiteral`), and `<` → `<=` in the total-effort comparison of `isBefore`, which only runs when the totals differ and is therefore equivalent. See proposal.md for the motivation.

## Goals / Non-Goals

**Goals:**

- Mutation testing in `just ci`, identical locally and in CI, failing below 90%.
- No survivor left unexplained: each is killed by a test or excluded with its reason.

**Non-Goals:**

- Incremental or diff-based runs.
- A Stryker dashboard or published reports.

## Decisions

### StrykerJS with the Vitest runner and the TypeScript checker

`@stryker-mutator/core`, `@stryker-mutator/vitest-runner` and `@stryker-mutator/typescript-checker`, all 10.1.1, pinned exactly like every other dependency. The Vitest runner reuses the existing test setup; the TypeScript checker sets aside mutants that do not compile, so they are not reported as survivors. Stryker is the maintained mutation testing tool for JavaScript and TypeScript; recorded in ADR 0003.

### Configuration in `stryker.config.json`

- `mutate`: `src/**/*.ts` except `src/**/*.test.ts`.
- `plugins` lists the runner and checker explicitly: with pnpm's isolated `node_modules`, Stryker cannot discover them on its own (checked in the probe).
- `thresholds`: `break: 90` (the run fails below), `low: 100`, `high: 100`, so any score under 100% is reported as a warning.
- `reporters`: `clear-text` and `progress` in the console, `html` to `reports/mutation/mutation.html`.
- JSON keeps the file inside Prettier's scope without a type-aware lint exception for a JavaScript config.

### Recipes

`ci` runs `pnpm exec stryker run` after `vitest run`, so cheap checks fail first. `just mutation` runs the same command alone. `.stryker-tmp/` and `reports/` are ignored by git and ESLint; Prettier's allow-list gains `stryker.config.json` only.

### Surviving mutants

- Error messages: the spec now requires them to name the offending member and effort (spec delta); the tests check this through a `rejection()` helper, which requires an `InvalidTurnInputError` and returns it, then match its message on the named values; efforts are matched as standalone numbers by a `standalone()` helper, so a digit inside a date or another number does not count. This kills the `""` mutants.
- `isBefore`: rewritten as "lower total wins; higher total loses; otherwise the older last completion wins". Every relational operator now changes behaviour on equal totals, which the tie tests cover.
- The error's `name`: excluded with `// Stryker disable next-line StringLiteral: …`, because it is a diagnostic detail of the class, not product behaviour.

## Risks / Trade-offs

- [CI gets slower as the code grows, since every run mutates everything] → revisit with Stryker's incremental mode once a CI run exceeds 5 minutes.
- [A 90% minimum lets up to 10% of mutants survive silently] → `low` and `high` at 100% make any survivor visible in every report; the review lens checks new survivors.
- [Exclusion comments can hide real gaps] → each must state its reason, and reviewers check them.
