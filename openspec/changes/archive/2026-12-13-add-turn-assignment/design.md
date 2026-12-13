# Design

## Context

The repository has no code yet: only Fonderie's files, `mise.toml` (just, and Node 22 for Fonderie's tools) and a `justfile` whose `ci` recipe checks nothing. Fonderie's CI installs what `mise.toml` declares, then runs `mise exec -- just ci` on Ubuntu; developers run the same recipe on Windows, where `just` uses PowerShell. The planned application stack (SvelteKit on Cloudflare) is not decided by this change, but the code should not need to move when it arrives.

## Goals / Non-Goals

**Goals:**

- The turn assignment rules as one pure, synchronous function, fully covered by tests derived from the scenarios.
- A toolchain where `just ci` is the single entry point, identical locally and in CI, on Windows and Linux.

**Non-Goals:**

- Any persistence format, API or user interface for members, opt-outs or completions.
- Formatting Fonderie-managed or installed files (`AGENTS.md`, `.github/`, `.claude/`, `.agents/`, `openspec/`).

## Decisions

### The rules are one pure function in `src/lib/turns/`

`assignee(chore, input)` takes a chore identifier and `{ members, optOuts, completions }` and returns `{ kind: "assignee", member }` or `{ kind: "none" }`. Members, chores are identified by strings; `members` is an array in join order; an opt-out is `{ member, chore }`; a completion is `{ member, chore, effort, at }` with `at` a `Date`.

- `src/lib/` is where SvelteKit expects shared code, so the module will not move when the application is added.
- A discriminated union makes "no assignee" impossible to ignore, unlike returning `undefined`.
- Alternative rejected: receiving precomputed total effort per member. It would push the fairness rule out of the tested module and into whatever computes the totals.

### Invalid input throws a dedicated error

Invalid input throws `InvalidTurnInputError` (a subclass of `Error`) whose message names the offending member or effort. Invalid input means a programming or data error upstream, not a normal outcome, so it is not part of the return type. Alternative rejected: a `Result` type, which would force every caller to handle a case that should never happen in practice.

### One pass over the completions

The function validates the members, then walks the completions once, accumulating each member's total effort and their latest completion of the requested chore, then picks the minimum by (total effort, last completion with "never" first, join position). This is linear in the number of completions and independent of their order, which gives the determinism requirement for free.

### Toolchain

- Every version is pinned exactly, and Renovate proposes upgrades: in `mise.toml`, `just = "1.59.0"`, `node = "26.15.0"` (current LTS; also enough for Fonderie's tools, which needed 22) and `pnpm = "12.29.0"`; in `package.json`, exact versions without `^` or `~`, and `saveExact: true` in `pnpm-workspace.yaml` so later `pnpm add` pins too.
- Development dependencies: `typescript` `6.0.3` (typescript-eslint supports up to 6.0; Renovate will propose 7 once it can), `vitest`, `prettier`, `eslint`, `typescript-eslint`, `@eslint/js`. No runtime dependency.
- `tsconfig.json`: `strict`, plus `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes`, `noEmit`; ES modules.
- `eslint.config.js`: `@eslint/js` recommended and typescript-eslint `strictTypeChecked`, with type information from `tsconfig.json`.
- Prettier with default settings (it reads `.editorconfig`). It checks only the files the stack owns: `src/` and the root configuration files. Markdown and YAML owned by Fonderie or OpenSpec are excluded through `.prettierignore`, so `just update-fonderie` never produces formatting failures.
- `justfile`: `ci` runs `pnpm install --frozen-lockfile`, `prettier --check`, `eslint`, `tsc` and `vitest run`, each through `pnpm exec`, so the recipe works unchanged in PowerShell and bash. Convenience recipes `fmt` (`prettier --write`) and `test` (`vitest`) are added for local use.
- `.gitignore` gains `node_modules/` and Vitest's output if missing.

### ADR

`docs/adr/0002-typescript-with-prettier-and-eslint.md`, written with the `write-adr` skill, records: TypeScript on Node with pnpm; Vitest; Prettier and ESLint with typescript-eslint over Biome (SvelteKit's default tooling and its Svelte support, at the cost of staying on TypeScript 6.0 for now). It states that the application framework and hosting are decided later.

## Risks / Trade-offs

- [TypeScript is held at 6.0 while 7 is current] → Renovate proposes the upgrade; the pin is a single line in `package.json`, and the ADR records why.
- [`just ci` on Windows runs under PowerShell] → recipes use only `pnpm exec <tool> <args>`, no shell syntax; checked by running `just ci` locally on Windows and in CI on Linux.
- [Total effort is recomputed from every completion on each call] → linear in a household's completions (a few thousand at most); caching can come with storage if ever needed.
