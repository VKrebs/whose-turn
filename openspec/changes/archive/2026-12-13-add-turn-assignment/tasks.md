# Tasks

## 1. Toolchain

- [x] 1.1 Declare `node = "26.15.0"`, `pnpm = "12.29.0"` and `just = "1.59.0"` in `mise.toml`; verify `mise install` succeeds and `node --version` prints v26
- [x] 1.2 Add `package.json` with the development dependencies from design.md pinned to exact versions (TypeScript `6.0.3`), with `saveExact: true` in `pnpm-workspace.yaml`, and commit `pnpm-lock.yaml`; verify `pnpm install --frozen-lockfile` succeeds
- [x] 1.3 Add `tsconfig.json`, `eslint.config.js`, `.prettierignore` and the `.gitignore` entries from design.md; verify `pnpm exec tsc`, `pnpm exec eslint .` and `pnpm exec prettier --check .` pass on the empty project and Prettier lists no Fonderie or OpenSpec file
- [x] 1.4 Replace the `ci` recipe in `justfile` with install, format check, lint, type-check and tests, and add `fmt` and `test`; verify `just ci` passes on Windows and fails when a file is badly formatted
- [x] 1.5 Write `docs/adr/0002-typescript-with-prettier-and-eslint.md` with the `write-adr` skill and list it in `docs/adr/README.md` if that file indexes ADRs; verify it follows the MADR template

## 2. Turn assignment rules

- [x] 2.1 Write one Vitest test per scenario of `specs/turn-assignment/spec.md` in `src/lib/turns/assignee.test.ts`, against the interface in design.md; verify they all fail, then stop for human approval of the tests
- [x] 2.2 Implement `assignee` and `InvalidTurnInputError` in `src/lib/turns/assignee.ts`; verify every test from 2.1 passes and `just ci` passes

## 3. Integration

- [x] 3.1 Push the branch and open a pull request naming and justifying each new dependency; verify `fonderie / just ci` passes on GitHub

## Workflow follow-up

- Archive the change once the pull request is merged.
