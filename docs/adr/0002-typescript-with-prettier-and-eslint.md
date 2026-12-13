---
status: accepted
date: 2026-12-13
decision-makers: [vkrebs]
---

# TypeScript on Node, checked by Prettier, ESLint and Vitest

## Context and Problem Statement

whose-turn needs a stack for its first code, the turn assignment rules, and later for a mobile-friendly web app (SvelteKit on Cloudflare is planned but not decided here). Fonderie requires the tools to be declared in `mise.toml` and every check to run through `just ci` (Fonderie ADR-0001). Which language and which formatter, linter and test runner do we use?

## Considered Options

* TypeScript on Node with pnpm, Vitest, Prettier, and ESLint with typescript-eslint
* TypeScript on Node with pnpm, Vitest, and Biome as formatter and linter

## Decision Outcome

Chosen option: "TypeScript on Node with pnpm, Vitest, Prettier, and ESLint with typescript-eslint", because it is the default tooling of SvelteKit, with complete support for `.svelte` files, and typescript-eslint's `strictTypeChecked` rules use type information to catch errors such as unhandled promises.

The toolchain, as of this decision:

* Node 26 (current LTS) and pnpm 12, declared in `mise.toml`.
* TypeScript pinned to 6.0.x in strict mode, with `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes`.
* Vitest for tests; Prettier with default settings; ESLint with `@eslint/js` recommended and typescript-eslint `strictTypeChecked`.
* `just ci` runs `pnpm install --frozen-lockfile`, the format check, lint, type-check and tests.

The application framework and hosting are left to a later ADR.

### Consequences

* Good, because the same language runs in the browser, the server and the tests, and adding SvelteKit needs no change of tooling.
* Good, because typed lint rules catch mistakes the compiler accepts.
* Bad, because TypeScript stays on 6.0 while 7 is current: typescript-eslint 8 supports TypeScript up to 6.0. Renovate proposes the upgrade once typescript-eslint supports 7.
* Bad, because two tools (Prettier and ESLint) are slower and need more configuration than Biome alone.
