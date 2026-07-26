# ARKOS Core Architecture

## Mission

ARKOS Core is the central brain of the platform.
It coordinates all services, agents, applications, and memory.

---

## Responsibilities

- Register all agents
- Route tasks
- Dispatch events
- Manage global state
- Coordinate workflows

---

## Core Principles

1. Core owns orchestration.
2. Agents never communicate directly.
3. Everything is event-driven.
4. Every module is replaceable.
5. Memory is a first-class citizen.
6. Business logic stays outside the Core.
7. The Core must stay small and stable.

---

## What DOES NOT belong in the Core

- UI
- Voice
- Browser automation
- AI model logic
- Database-specific code
- Business workflows

---

## Long-term Goal

Build an operating system capable of orchestrating intelligent companies.

