# ADR-011 — CLI Generation Pipeline

## Status

Accepted

## Context

ARKOS can create an ExecutionPlan, render templates, and write files.

However, these capabilities are not yet connected through the CLI.

## Decision

The CLI becomes the official entry point for project generation.

Pipeline:

CLI
 ↓
Brain
 ↓
ExecutionPlan
 ↓
Validator
 ↓
Generator
 ↓
FilesystemWriter
 ↓
Generated Project

## Responsibilities

CLI
- Parse user commands
- Build BrainRequest
- Invoke the generation pipeline

Brain
- Produce an ExecutionPlan

Generator
- Produce a RenderedArtifact

FilesystemWriter
- Persist generated files

## Consequences

All future project generation must start from the CLI.

The CLI becomes the public interface of ARKOS.
