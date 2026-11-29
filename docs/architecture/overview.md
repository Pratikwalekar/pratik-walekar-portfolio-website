# Architecture Overview

This monorepo powers a dynamic, production-ready personal portfolio and headless CMS.

## High-Level Topology

- **apps/web**: Client-facing portal and Administrative Dashboard built with Next.js (App Router).
- **apps/api**: RESTful Express service handling data persistence, authentication, rate limiting, and business logic.
- **packages/database**: Centralized Prisma ORM models and schema migrations targeting MySQL.
- **packages/validations**: Cross-application Zod validation schemas ensuring client and server request parity.
- **packages/types**: Core domain interfaces and DTOs shared across packages and apps.
