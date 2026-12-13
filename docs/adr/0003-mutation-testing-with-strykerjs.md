---
status: accepted
date: 2026-12-13
decision-makers: [vkrebs]
---

# Mutation testing with StrykerJS, failing below 90%

## Context and Problem Statement

Fonderie requires `just ci` to run mutation testing with a minimum score once a product has code, so that tests which would miss a broken behaviour fail the CI. whose-turn is TypeScript tested with Vitest (ADR 0002). Which tool do we use, with which minimum score, and on which code?

## Considered Options

* StrykerJS, full run on `src/`, failing below 90%, any score under 100% reported as a warning
* StrykerJS, full run, failing below 100%
* StrykerJS, mutating only the files a branch changes

## Decision Outcome

Chosen option: "StrykerJS, full run on `src/`, failing below 90%, any score under 100% reported as a warning", because StrykerJS is the maintained mutation testing tool for TypeScript, with a Vitest runner and a TypeScript checker that sets aside mutants that do not compile; 90% catches weak tests without making every equivalent mutant a blocker; and a full run takes about half a minute today.

Mutating only the changed files was rejected for now: Fonderie's CI checks out a single commit, so the branch's changes cannot be computed there. We revisit it, with Stryker's incremental mode, once a CI run exceeds 5 minutes.

### Consequences

* Good, because a test suite that would let a broken behaviour pass fails `just ci`, locally and in CI.
* Good, because every survivor is visible in the report, even above the minimum.
* Bad, because up to 10% of mutants can survive without failing the run; reviewers must look at new survivors.
* Bad, because every run mutates all of `src/`, so CI slows down as the product grows.
