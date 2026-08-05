# ARKOS AI Handoff

## Current Branch
`feature/sprint-37-agent-framework`

## Last Completed Sprint
Sprint 40 — Consume `Understanding` in reasoning and planning (commit
`c731843`). `reason()` now folds workspace type, languages, and frameworks
into its explanation; `ArkosPlanner.createPlan()` derives `stackNotes` from
`context.understanding` instead of discarding it.

## Current Architecture State
Pipeline: `Observe (world-model) → Understand (brain) → Reason (brain) →
Plan (planner/brain)` is wired end-to-end and exercised via `apps/cli`'s
`ask`/`make` commands. `RepositoryObserver` produces a real `WorldModel`;
`understand()` produces `ProjectUnderstanding`; `Brain.reason()` orchestrates
all of it into a `BrainResult`. `@arkos/knowledge`/`validator`/`generator`
back the legacy `think()`/`make` path. `@arkos/repository` powers
`analyze`/`graph`/`callers`/`callees`. Plan → Execute → Reflect → Learn is
**not** wired: `Brain.reflect()` echoes its input, and
`executor`/`reflection`/`learning`/`memory-engine`/`agents` are standalone,
non-stub packages not yet consumed by `Brain` or the CLI.

## Remaining Milestones
1. Wire Plan → Execute (`@arkos/executor`)
2. Wire Execute → Reflect (`@arkos/reflection`)
3. Wire Reflect → Learn (`@arkos/learning`)
4. Understanding-driven strategy selection
5. Persistent memory (`@arkos/memory-engine`/`memory`)
6. Agent-level orchestration (`@arkos/agents`)
7. v1.0 stabilization audit

Full detail: `ROADMAP.md`, `SPRINTS.md`.

## Known Technical Debt
- `Brain.reflect()` is a no-op passthrough.
- `executor`, `reflection`, `learning`, `memory-engine`, `agents` exist but
  are unwired (real minimal implementations, not stubs, per Constitution).
- `reason()` strategy selection is pure keyword matching; `Understanding` is
  used for explanation text only, not for choosing strategy.
- `@arkos/memory-engine` is in-memory only, lost between CLI invocations.
- `apps/dashboard`, `apps/desktop`, `apps/voice` not yet audited against the
  Constitution.

## Next Sprint
Sprint 41 — Wire Plan → Execute: `Brain`/`ArkosEngine` passes its plan to
`ArkosExecutor.execute()`; `BrainResult` gains the `ExecutionResult`; CLI
`ask` prints execution outcome. See `SPRINTS.md` for full acceptance
criteria.

## Build Status
`pnpm typecheck` and `pnpm build` green as of commit `4b5259f`.

## Testing Status
`pnpm test` green (smoke-test script) as of commit `4b5259f`.
