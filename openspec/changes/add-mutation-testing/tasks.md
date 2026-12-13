# Tasks

## 1. Specified behaviour

- [ ] 1.1 Make each invalid-input test in `src/lib/turns/assignee.test.ts` also check the values its scenario requires in the error message; verify each fails when its message is replaced with an empty string, then stop for human approval of the tests
- [ ] 1.2 Rewrite `isBefore` as three explicit comparisons and exclude the error's `name` from mutation with its reason; verify the 22 tests still pass

## 2. Mutation testing

- [ ] 2.1 Add `@stryker-mutator/core`, `@stryker-mutator/vitest-runner` and `@stryker-mutator/typescript-checker` 10.1.1 as exact development dependencies; verify `pnpm install --frozen-lockfile` succeeds and every license is OSI-approved
- [ ] 2.2 Add `stryker.config.json` as in design.md and ignore `.stryker-tmp/` and `reports/` in `.gitignore` and `eslint.config.js`; verify `pnpm exec stryker run` reports 100% and writes `reports/mutation/mutation.html`
- [ ] 2.3 Add Stryker to the `ci` recipe after the tests and add a `mutation` recipe; verify `just ci` passes, and fails when a test is weakened enough to drop the score below 90%
- [ ] 2.4 Set ADR 0003 to `accepted` and document `just mutation` in `README.md`; verify the ADR index matches

## 3. Integration

- [ ] 3.1 Archive the change on the branch, so `openspec/specs/turn-assignment/spec.md` carries the modified requirement; verify `openspec validate --specs --strict` passes
- [ ] 3.2 Push and open a pull request from Fonderie's template, naming and justifying each new dependency; verify `fonderie / just ci` passes on GitHub
