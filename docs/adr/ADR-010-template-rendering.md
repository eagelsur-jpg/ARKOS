# ADR-010 — Template Rendering

## Status

Accepted

## Context

The Generator currently produces RenderedArtifacts.

The next evolution is to ensure that every generated artifact
contains real files produced from registered templates.

## Decision

The Generator becomes responsible for requesting rendered templates.

It never creates file contents itself.

Responsibilities:

ExecutionPlan
        │
        ▼
Generator
        │
        ▼
Template Engine
        │
        ▼
RenderedArtifact

The Template Engine owns all template contents.

The Generator only orchestrates rendering.

## Consequences

- Templates become the single source of generated content.
- Generator remains independent from file contents.
- New templates can be added without modifying Generator.
