# ARKOS Constitution

This document is the permanent source of truth for how ARKOS is designed, built,
and extended. It reflects the architecture as it exists in the repository today,
not an aspirational rewrite. Every future sprint must comply with it.

## 1. Mission

ARKOS is a monorepo-native, AI-assisted engineering system built around a single
cognitive pipeline:

```
Observe (world-model) → Understand (brain) → Reason (brain) → Plan (planner/brain)
→ Generate/Validate (generator/validator) → Execute (runtime/executor)
```

The mission is to give ARKOS a grounded model of the repository it operates in
(`WorldModel` → `ProjectUnderstanding`) and use that model to drive every
downstream decision — reasoning strategy, plan generation, code generation,
validation, and execution — instead of acting on raw, uninterpreted repository
data or hard-coded assumptions.

ARKOS is consumed today through `apps/cli` (`arkos doctor|analyze|run|ask|make|graph|callers|callees`),
with `apps/dashboard`, `apps/desktop`, and `apps/voice` as additional, currently
thin, surfaces onto the same core packages.

## 2. Engineering Rules

1. **One sprint, one capability.** Each sprint ships exactly one coherent
   capability end-to-end. Do not bundle unrelated fixes into a sprint unless the
   fix blocks the sprint's objective.
2. **No placeholders.** Every function must have a real implementation tied to
   its stated purpose. Stub classes that return hard-coded success values
   (e.g. `{ success: true }` with no logic) are legacy debt, not a pattern to
   repeat — new sprints must not add to it.
3. **No new packages without an explicit sprint objective.** The workspace
   already has 30+ packages; growth must be deliberate, not incidental.
4. **No empty interfaces.** Every exported type must have at least one field
   that is actually read by a consumer.
5. **Keep the gates green.** `pnpm typecheck`, `pnpm build`, and `pnpm test`
   must all pass before a commit. A sprint is not complete until all three are
   green.
6. **Commit only after everything is green.** Never commit partial, red, or
   speculative work.
7. **Preserve existing public APIs** unless a sprint explicitly authorizes a
   breaking change. Additive, backward-compatible changes (new optional
   fields, new methods) are preferred over signature changes.
8. **Root-cause over workaround.** Fix the underlying cause of a build/type
   error; do not suppress it (`@ts-ignore`, `any`-casting away real errors,
   skipping hooks).
9. **Investigate before deleting.** Before removing a file, directory, or
   dependency, confirm it is genuinely unreferenced. Unfamiliar in-progress
   state is investigated, not discarded.
10. **Stop at the sprint boundary.** When a sprint's objective is met and the
    gates are green, stop. Do not pull forward next-sprint work.

## 3. Architecture Rules

1. **Cross-package imports go through package names, never relative paths.**
   Import `@arkos/<package>`, never `../../<package>/src`. Relative
   cross-package imports break TypeScript project references (TS6059/TS6307)
   and are the single most common defect class seen in this repo's history.
2. **Every internal dependency is a real workspace dependency.** If package A
   imports from `@arkos/B`, then `A/package.json` must declare
   `"@arkos/B": "workspace:*"` and `A/tsconfig.json` must have a matching
   project reference in `references`.
3. **No dependency cycles.** The current dependency direction is:
   `world-model → brain → planner`, `brain → validator/generator`,
   `runtime → compiler/test-runner/linter/formatter/security/git`. Planner
   must never import from Brain; Brain must never import from Engine. When a
   package needs data from a package that would create a cycle, pass the data
   as a loosely-typed value (see `PlannerContext.understanding: unknown`) and
   narrow it locally instead of adding the reverse dependency.
4. **The Brain pipeline is the integration point.** `Brain.reason()` is the
   single place where Observe → Understand → Reason → Plan are wired
   together. New capabilities that need repository context integrate through
   `ProjectUnderstanding`, not by re-observing the filesystem independently.
5. **`WorldModel` is the only source of repository facts.** Project name,
   package manager, workspace type, detected languages, detected frameworks,
   and repository structure are computed once by `RepositoryObserver` and
   flow downstream. Do not re-implement detection logic in other packages.
6. **`ProjectUnderstanding` is the only structured summary consumed by
   reasoning/planning.** `reason()` and `ArkosPlanner.createPlan()` must read
   from it explicitly (workspace type, languages, frameworks, package/file
   counts) rather than ignoring fields they receive.
7. **Composite TypeScript builds are authoritative.** `pnpm build` (`tsc -b
   tsconfig.build.json`) is the real cross-package correctness check;
   `pnpm typecheck` (plain `tsc --noEmit`) is a fast local check. Both must
   pass, and `pnpm build` must be run after touching any package whose
   compiled `.d.ts` output another package imports, since stale `dist/`
   declarations can mask real type errors.
8. **`pnpm-workspace.yaml` and `.npmrc` are load-bearing.** The `packages:`
   glob and `link-workspace-packages=true` are required for `@arkos/*` names
   to resolve locally instead of hitting the public npm registry.

## 4. Token Efficiency Rules

1. **Read only what the sprint touches.** Do not perform broad repository
   scans (`find`, `grep -r`, `ls -R`) when the target files are already known
   from the sprint objective or prior context.
2. **Prefer targeted reads over full-tree exploration.** Use direct file
   reads for named files; reserve exploration tools for genuinely unknown
   locations.
3. **Do not re-derive facts already established in the conversation.** Reuse
   previously read file contents instead of re-reading unchanged files.
4. **Batch independent operations.** Run independent reads, greps, and
   checks in parallel rather than sequentially.
5. **Keep sprint output terse.** Deliverables are: files changed, why, and
   gate status (or remaining work). No narrative retelling of the
   investigation process.
6. **No speculative documents.** Do not generate design docs, ADRs, or
   summaries unless a sprint or the user explicitly asks for them.

## 5. Definition of Done

A sprint is Done only when **all** of the following hold:

- [ ] The sprint's single stated capability is implemented completely — no
      partial implementations, no TODO-marked gaps.
- [ ] No new package was created unless explicitly authorized.
- [ ] No placeholder function, empty interface, or dead stub was added.
- [ ] `pnpm typecheck` passes with zero errors.
- [ ] `pnpm build` passes with zero errors.
- [ ] `pnpm test` passes.
- [ ] All cross-package imports use `@arkos/*` package names with matching
      `package.json` dependencies and `tsconfig.json` references.
- [ ] No existing public API was broken (or the break was explicitly
      authorized by the sprint objective).
- [ ] Changes are committed with a message describing the capability added.
- [ ] Work stopped at the sprint boundary — no next-sprint work included.
