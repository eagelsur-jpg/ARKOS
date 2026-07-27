# ARKOS Generator

Responsibilities

- Consume ExecutionPlans
- Produce RenderedArtifacts

The Generator never:

- Writes files
- Reads templates directly
- Knows filesystem details

Pipeline

ExecutionPlan
      │
      ▼
Generator
      │
      ▼
RenderedArtifact
