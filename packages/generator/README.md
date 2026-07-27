# ARKOS Generator

## Responsibility

The Generator executes an ExecutionPlan.

Current capabilities:

- CREATE_DIRECTORY
- GENERATE_FILE

Architecture:

ExecutionPlan
      │
      ▼
Executor
      │
      ▼
Registry
      │
      ▼
Action

The Generator never thinks.

The Brain creates plans.

The Generator executes them.
