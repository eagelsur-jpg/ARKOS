# ADR-009 — Real Project Generation

## Status

Accepted

## Context

ARKOS currently produces:

- ExecutionPlan
- RenderedArtifact

These are intermediate representations.

The system must now generate complete, usable projects.

## Decision

The final output of the ARKOS pipeline is a generated project.

Pipeline:

User
↓
Intent
↓
Brain
↓
ExecutionPlan
↓
Validator
↓
Generator
↓
Template Engine
↓
RenderedArtifact
↓
Output
↓
Filesystem
↓
Generated Project

## Responsibilities

Brain
- Understand intent
- Produce execution plans

Validator
- Validate execution plans
- Never modify them

Generator
- Convert execution plans into rendered artifacts
- Never write files

Output
- Persist rendered artifacts

Filesystem
- Store generated files

## Consequences

- ExecutionPlan is no longer considered the final result.
- RenderedArtifact becomes an internal representation.
- The official product of ARKOS is a generated project.
- Future work will focus on generating complete projects rather than adding architectural layers.
