# ARKOS Templates

Responsibilities

- Store TemplateDefinitions
- Render templates
- Produce multiple files
- Replace placeholders

Pipeline

TemplateDefinition
        │
        ▼
Render Engine
        │
        ▼
Rendered Files

The Template Engine never writes files.

The Generator is responsible for writing rendered files.
