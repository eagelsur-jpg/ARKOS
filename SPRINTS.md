# ARKOS Sprints

One capability per sprint. Each sprint below corresponds to a milestone in
`ROADMAP.md`. Sprints are numbered starting at 41 (Sprint 40 — "consume
Understanding in reasoning and planning" — is already complete, commit
`c731843`).

Standing rules for every sprint (see `ARKOS_CONSTITUTION.md`): no new
packages unless the sprint explicitly says so, no placeholders, no empty
interfaces, keep `pnpm typecheck` / `pnpm build` / `pnpm test` green, commit
only when green, stop at the sprint boundary.

---

## Sprint 41 — Wire Plan → Execute (Milestone 1)

**Capability:** `Brain`-produced plans are actually executed, not just
printed.

**Scope:** `Brain.reason()` (or `ArkosEngine.run()`) passes its resulting
plan to `@arkos/executor`'s `ArkosExecutor.execute()`. `BrainResult` gains a
field carrying the `ExecutionResult`. The CLI's `ask` command prints the
execution outcome alongside the plan.

**Acceptance criteria:**
- [ ] `@arkos/brain` (or `@arkos/engine`) declares a real dependency on
      `@arkos/executor` (`workspace:*` + tsconfig reference).
- [ ] `Brain.reason()` calls `ArkosExecutor.execute(plan)` and includes the
      resulting `ExecutionResult` in its return value.
- [ ] `apps/cli`'s `ask` command output includes execution status
      (success/message), not only the raw plan JSON.
- [ ] No existing `BrainResult` field is removed; the addition is additive.
- [ ] `pnpm typecheck`, `pnpm build`, `pnpm test` all green.

---

## Sprint 42 — Wire Execute → Reflect (Milestone 2)

**Capability:** Execution results are reflected on, and `Brain.reflect()`
does real work.

**Scope:** `@arkos/brain` depends on `@arkos/reflection`. `Brain.reflect()`
calls `ArkosReflection.analyze(result)` and returns a `BrainResult` carrying
the real `ReflectionReport` instead of echoing its input unchanged.

**Acceptance criteria:**
- [ ] `@arkos/brain` declares a dependency on `@arkos/reflection`.
- [ ] `Brain.reflect()` delegates to `ArkosReflection.analyze()` and returns
      a report derived from the actual execution outcome (not an empty
      `observations`/`recommendations` array).
- [ ] `ArkosReflection.analyze()` is extended with real logic that inspects
      its input (e.g. flags a failed execution, notes plan/strategy used) —
      it must no longer be a hard-coded `{ success: true, observations: [],
      recommendations: [] }` stub.
- [ ] `pnpm typecheck`, `pnpm build`, `pnpm test` all green.

---

## Sprint 43 — Wire Reflect → Learn (Milestone 3)

**Capability:** Reflection outcomes accumulate as learning history and are
consulted on future reasoning.

**Scope:** `@arkos/brain` depends on `@arkos/learning`. After
`Brain.reflect()` produces a `ReflectionReport`, `Brain` records a
`LearningRecord` via `ArkosLearning.record()`. `Brain.reason()` reads
`historyLog()` for goals/outcomes relevant to the current goal and factors
that into `reason()`'s explanation (e.g. "this goal previously failed twice").

**Acceptance criteria:**
- [ ] `@arkos/brain` declares a dependency on `@arkos/learning`.
- [ ] Every `Brain.reason()` invocation that completes reflection records a
      `LearningRecord` (goal, success, timestamp).
- [ ] `reason()` accepts (or `Brain` passes in) relevant history entries and
      reflects them in `ReasoningResult.explanation`.
- [ ] `ArkosLearning` history persists only within process lifetime (no
      new storage backend introduced in this sprint — that is Milestone 5).
- [ ] `pnpm typecheck`, `pnpm build`, `pnpm test` all green.

---

## Sprint 44 — Understanding-driven strategy selection (Milestone 4)

**Capability:** `reason()`'s strategy selection uses `ProjectUnderstanding`,
not only goal keywords.

**Scope:** Extend `reason()` so that, alongside keyword matching,
`ProjectUnderstanding.languages`/`frameworks`/`workspaceType` can shift the
selected strategy or attach a concrete downstream signal (e.g. a
`preferredLanguage` field on `ReasoningResult`) that `@arkos/generator`
reads when producing output.

**Acceptance criteria:**
- [ ] `ReasoningResult` gains at least one new field derived from
      `ProjectUnderstanding` (e.g. `preferredLanguage`), additive only.
- [ ] `@arkos/generator` consumes the new field when present.
- [ ] Existing keyword-based strategy selection (`generate`/`modify`/
      `analyze`) is preserved — this sprint augments it, it does not replace
      it.
- [ ] A concrete before/after example (documented in the commit message) of
      how the same goal string produces different generator behavior across
      two different `ProjectUnderstanding` inputs.
- [ ] `pnpm typecheck`, `pnpm build`, `pnpm test` all green.

---

## Sprint 45 — Persistent memory (Milestone 5)

**Capability:** `Brain` reads/writes through durable memory instead of
per-process in-memory state only.

**Scope:** Back `@arkos/memory-engine` (or `@arkos/memory`, whichever is
designated in the sprint kickoff) with file-backed persistence (e.g. a JSON
store under the repository or a user config directory). `Brain` writes a
memory entry after each `reason()` call and reads relevant entries back in
on the next invocation.

**Acceptance criteria:**
- [ ] `ArkosMemory` (or the designated memory package) persists entries to
      disk and reloads them on construction — no data lost between separate
      CLI invocations.
- [ ] `Brain` writes one memory entry per completed `reason()` call and
      reads prior entries relevant to the current goal before reasoning.
- [ ] No new package created; persistence is added to the existing memory
      package's implementation.
- [ ] Storage location and format are documented in the commit message.
- [ ] `pnpm typecheck`, `pnpm build`, `pnpm test` all green.

---

## Sprint 46 — Agent-level orchestration (Milestone 6)

**Capability:** `@arkos/agents` orchestrates multiple `Brain` runs and is
reachable from the CLI.

**Scope:** Define what `@arkos/agents` coordinates (e.g. running a queue of
goals sequentially through `Brain`, aggregating their `BrainResult`s). Add a
new CLI command (e.g. `arkos agents run <file>`) that exercises it.

**Acceptance criteria:**
- [ ] `@arkos/agents` has a concrete, non-stub orchestration API (e.g.
      `runGoals(goals: string[]): Promise<BrainResult[]>`) that actually
      invokes `Brain` per goal, using the Execute/Reflect/Learn loop from
      Sprints 41–43.
- [ ] `apps/cli` gains one new command that exercises `@arkos/agents`
      end-to-end against a real input (file or inline list of goals).
- [ ] No parallel/duplicate reasoning pipeline is created — `@arkos/agents`
      reuses `Brain`, it does not reimplement it.
- [ ] `pnpm typecheck`, `pnpm build`, `pnpm test` all green.

---

## Sprint 47 — v1.0 stabilization audit (Milestone 7)

**Capability:** The full pipeline is verified end-to-end and every package
is either wired in or explicitly documented as a standalone utility.

**Scope:** No new features. Run `arkos ask` and `arkos make` against a real
goal and confirm every stage (Observe → Understand → Reason → Plan →
Execute → Reflect → Learn) executes and produces non-trivial output. Audit
`apps/dashboard`, `apps/desktop`, `apps/voice` against the Constitution and
record findings (do not silently leave them unaudited).

**Acceptance criteria:**
- [ ] A single `arkos ask "<goal>"` run is documented (in the commit
      message or a short appendix to `ROADMAP.md`) showing output from every
      pipeline stage.
- [ ] Every package under `packages/*` is listed in `ROADMAP.md` as either
      "wired into the pipeline" or "standalone utility, not yet integrated"
      — no package left unaccounted for.
- [ ] `apps/dashboard`, `apps/desktop`, `apps/voice` each have a one-line
      status note added to `ROADMAP.md`.
- [ ] `pnpm typecheck`, `pnpm build`, `pnpm test` all green.
- [ ] `ROADMAP.md` "Current Status" section is updated to reflect v1.0
      readiness.
