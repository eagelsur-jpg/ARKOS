# ADR-012 — Executor as Pipeline Orchestrator

## Status

Accepted

## Context

ARKOS currently contains two execution paths.

Path A

Brain
↓
ExecutionPlan
↓
Executor
↓
Actions

Path B

Brain
↓
ExecutionPlan
↓
Generator
↓
RenderedArtifact
↓
FilesystemWriter

Maintaining both execution models introduces duplicated responsibilities.

## Decision

Executor becomes the single orchestration layer.

Its responsibility is to execute the complete generation pipeline.

ExecutionPlan
↓
Generator
↓
RenderedArtifact
↓
FilesystemWriter

Executor no longer owns project generation logic.

It coordinates the components responsible for generation.

## Consequences

- Single execution pipeline.
- Generator becomes the only generation engine.
- FilesystemWriter becomes the only persistence layer.
- CLI will execute the Executor rather than individual actions.
