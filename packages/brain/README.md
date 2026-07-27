# ARKOS Brain

## Responsibilities

- Parse commands
- Validate grammar
- Produce Intent
- Produce Execution Plans
- Build Task Graphs

Architecture

Human
  ↓
Tokenizer
  ↓
Grammar Validator
  ↓
Intent Parser
  ↓
Planner
  ↓
ExecutionPlan

The Brain never writes files.

The Generator never thinks.
