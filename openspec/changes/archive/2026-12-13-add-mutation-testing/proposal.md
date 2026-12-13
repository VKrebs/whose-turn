# Proposal

## Why

Fonderie now requires `just ci` to run mutation testing with a minimum score once a product has code, so that a test suite that would miss a broken behaviour fails the CI. whose-turn has code and no mutation testing. A first measurement with StrykerJS scored 89.71%: 7 mutants survived, showing that nothing checks what the invalid-input errors say, and that one comparison carries an equivalent mutant.

## What Changes

- `just ci` runs StrykerJS mutation testing on the product's code after the tests, and fails below a mutation score of 90%; a new `just mutation` recipe runs it alone.
- The errors raised for invalid input name what is wrong: the offending member, and the effort when the effort is invalid.
- The tie comparison is rewritten without changing behaviour, so it no longer carries an equivalent mutant; the error's name is excluded from mutation, with the reason in a comment.
- ADR 0003 records mutation testing with StrykerJS.

Out of scope: mutating only the code a branch changes (CI checks out a single commit; revisited when a run exceeds 5 minutes in CI), publishing reports to a dashboard, and mutation testing of anything outside `src/`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `turn-assignment`: the requirement "Invalid input is rejected" now also requires the error message to name the offending member, and the effort when it is invalid.

## Notes for later changes

- From the review of `add-turn-assignment`: in `turn-assignment`, the requirement "Lowest total effort is the assignee" says a member is eligible unless they opted out of the chore, while the glossary's "eligible" also excludes absent members. The change that specifies absences must MODIFY that requirement rather than add a contradictory one.
- Mutation testing mutates all of `src/` on every run. Once a CI run exceeds 5 minutes, a change should switch to Stryker's incremental mode (ADR 0003).

## Impact

- `src/lib/turns/assignee.ts`: tie comparison rewritten; one exclusion comment. Behaviour unchanged except for what the error messages must contain, which they already do.
- `src/lib/turns/assignee.test.ts`: the invalid-input tests also check the error message.
- New development dependencies: `@stryker-mutator/core`, `@stryker-mutator/vitest-runner`, `@stryker-mutator/typescript-checker` (Apache-2.0), pinned exactly.
- New `stryker.config.json`; `justfile`, `.gitignore`, `.prettierignore` and `eslint.config.js` updated.
- CI takes about half a minute longer.
