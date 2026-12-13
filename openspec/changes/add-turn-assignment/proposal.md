# Proposal

## Why

Deciding whose turn it is, fairly, is the heart of whose-turn: every later feature (chores, completions, reminders) needs to know who the assignee of a chore is. Settling these rules first, as pure logic with no storage or screens, lets us agree on fairness before anything depends on it. The product also has no stack yet, so this first change sets up the toolchain the rules need.

## What Changes

- Add the turn assignment rules. Given a chore, the household's members in join order, their opt-outs and the completions so far, the rules return the assignee of that chore, or "no assignee":
  - eligible members are those who have not opted out of the chore;
  - the eligible member with the lowest total effort is chosen; total effort is the sum of the effort of a member's completions across all chores;
  - ties go to the member whose last completion of this chore is the oldest, members who never did it first; remaining ties go to the member who joined first;
  - invalid input is rejected with an error.
- Set up the TypeScript toolchain: Node and pnpm in `mise.toml`; TypeScript, Vitest, Prettier and ESLint as development dependencies; `just ci` runs the format check, lint, type-check and tests.
- Record the toolchain in a product ADR.

Out of scope: absences, the starting total effort of new members, skip, hand over, due dates and intervals, storage, screens, and what the product does when a chore has no assignee.

## Capabilities

### New Capabilities

- `turn-assignment`: who the assignee of a chore is, from the household's members, opt-outs and completions.

### Modified Capabilities

None.

## Impact

- New source and test files for the rules; no storage, network or user interface.
- New development dependencies: TypeScript (pinned to 6.0.x, the latest version typescript-eslint supports), Vitest, Prettier, ESLint and typescript-eslint. No runtime dependency.
- `mise.toml` gains Node 26 and pnpm; `justfile`'s `ci` recipe runs the new checks, in CI too.
- New ADR `docs/adr/0002-…` recording the toolchain. SvelteKit and Cloudflare are not decided here.
