# ARKOS Roadmap

## Current Status

ARKOS's cognitive pipeline is partially wired end-to-end. As of this writing
(post Sprint 40, commit `c731843`):

**Working and connected:**
- `@arkos/world-model` — `RepositoryObserver.observe()` returns a real
  `WorldModel`: project name, package manager, workspace type, detected
  languages (by file extension), detected frameworks (by dependency scan),
  and repository structure (package dirs, app dirs, file count).
- `@arkos/brain` — `understand()` converts `WorldModel` into a structured
  `ProjectUnderstanding` (languages, frameworks, workspace type, package/file
  counts, human-readable summary). `reason()` selects a strategy
  (`generate` / `modify` / `analyze`) from goal keywords and now folds
  `ProjectUnderstanding` into its explanation. `Brain.reason()` orchestrates
  Observe → Understand → Reason → Plan and returns a `BrainResult`.
- `@arkos/planner` — `ArkosPlanner.createPlan()` receives goal, strategy,
  understanding, and reasoning, and now derives `stackNotes` from
  `understanding` instead of discarding it.
- `@arkos/knowledge`, `@arkos/validator`, `@arkos/generator` — consumed by
  `Brain.think()` / `createPlan()` (legacy planning path) and by the CLI's
  `make` command (`executePlan`).
- `@arkos/repository` — `RepositorySymbolIndex` powers `arkos analyze`,
  `arkos graph`, `arkos callers`, `arkos callees`.
- `@arkos/runtime` — assembles `compiler`, `test-runner`, `linter`,
  `formatter`, `security`, and `git` into an execution pipeline, but is not
  yet invoked from `Brain` or the CLI's `ask`/`make` commands.
- `apps/cli` — the primary interface today: `doctor`, `analyze`, `run`
  (workflow), `ask` (Brain reasoning), `make` (generate + execute), `graph`,
  `callers`, `callees`.

**Present but not yet wired into the pipeline:**
- `@arkos/executor`, `@arkos/reflection`, `@arkos/learning`,
  `@arkos/memory-engine`, `@arkos/agents` — each defines a real, minimal type
  and class, but none is imported by `Brain`, `Engine`, or the CLI. They are
  standalone building blocks, not stubs to be deleted, but they do not yet
  participate in an end-to-end flow. `Brain.reflect()` currently returns its
  input unchanged instead of delegating to `@arkos/reflection`.
- `@arkos/engine` — `ArkosEngine.run()` is a thin wrapper around
  `Brain.reason()`; it does not yet add pipeline stages, execution, or
  reflection on top of Brain's output.
- `apps/dashboard`, `apps/desktop`, `apps/voice` — present as apps but not
  audited as part of this roadmap; they are out of scope until the core
  Observe→Understand→Reason→Plan→Execute loop is complete.

**Known gaps:**
- No execution stage: a Brain-produced plan is never handed to
  `@arkos/executor` or `@arkos/runtime` for actual execution.
- No reflection/learning loop: results are never fed back through
  `@arkos/reflection` or `@arkos/learning` to influence future reasoning.
- No persistent memory: `@arkos/memory-engine` (in-memory only) and
  `@arkos/memory` are not consulted by `Brain` when reasoning.
- `reason()`'s strategy selection is still pure keyword matching; it does not
  yet use `ProjectUnderstanding` to *choose* a strategy, only to *describe*
  one.

## Remaining Milestones to v1.0

### Milestone 1 — Close the Plan → Execute loop
Wire `ArkosEngine`/`Brain` to hand its produced plan to `@arkos/executor` (or
`@arkos/runtime`, if the plan format matches its pipeline stages), and surface
a real `ExecutionResult` back to the CLI's `ask`/`make` commands instead of
only printing the plan.

### Milestone 2 — Close the Execute → Reflect loop
After execution, pass the `ExecutionResult` through `@arkos/reflection` to
produce a real `ReflectionReport`, and have `Brain.reflect()` delegate to it
instead of echoing its input.

### Milestone 3 — Close the Reflect → Learn loop
Feed `ReflectionReport` outcomes into `@arkos/learning` so `ArkosLearning`
accumulates a real history, and have `Brain` consult that history (e.g. past
success/failure for similar goals) when reasoning.

### Milestone 4 — Understanding-driven strategy selection
Extend `reason()` so `ProjectUnderstanding` (languages, frameworks,
workspace type) can influence the *chosen* strategy and the plan's
downstream behavior (e.g. template/language selection in `@arkos/generator`),
not only the explanation text.

### Milestone 5 — Persistent memory
Back `@arkos/memory-engine` (or `@arkos/memory`) with durable storage and
have `Brain` read/write through it across CLI invocations, instead of each
`ask`/`make` call starting from a fresh in-memory state.

### Milestone 6 — Agent-level orchestration
Define what `@arkos/agents` actually orchestrates (multiple `Brain`
instances/goals, or multiple pipeline runs), and wire it into the CLI as a
new command, only once Milestones 1–3 give it a real loop to orchestrate.

### Milestone 7 — v1.0 stabilization
Full pipeline (`Observe → Understand → Reason → Plan → Execute → Reflect →
Learn`) exercised end-to-end via `arkos ask`/`arkos make`, all packages in
`packages/*` either wired into the pipeline or explicitly documented as
standalone utilities, and `apps/dashboard`/`apps/desktop`/`apps/voice`
audited against the same Constitution rules as the core packages.

Milestones are ordered by pipeline dependency: each milestone assumes the
previous one is wired and green. Sprints within a milestone are tracked in
`SPRINTS.md`.
