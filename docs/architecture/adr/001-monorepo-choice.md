# ADR 001: Adoption of Monorepo with Turborepo and pnpm Workspaces

## Status
Accepted

## Context
A personal portfolio with a dynamic CMS requires tight coupling between backend data structures and frontend UI components. Separate repositories introduce duplicate types, schema synchronization latency, and complex deployment coordination.

## Decision
Adopt a Monorepo powered by pnpm workspaces and Turborepo.

## Consequences
- Single commit history guarantees atomic full-stack feature releases.
- Zod schemas and TypeScript types are shared without publishing private npm packages.
- Fast, cached CI/CD builds powered by Turborepo pipeline caching.
