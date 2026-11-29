# Dynamic Personal Portfolio Monorepo

Enterprise-grade personal portfolio and content management system monorepo.

## Tech Stack
- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS, Zustand, TanStack Query
- **Backend:** Node.js, Express.js, TypeScript, Winston Logger, Zod
- **Database & ORM:** MySQL 8.0, Prisma ORM
- **Shared Packages:** Types, Validations (Zod), Database client, Tooling configs
- **Infrastructure:** Docker, Nginx, Turborepo, npm workspaces

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Setup environment variables:**
   ```bash
   cp .env.example .env
   cp apps/api/.env.example apps/api/.env
   cp apps/web/.env.example apps/web/.env.local
   ```

3. **Initialize Database:**
   ```bash
   npm run db:generate
   npm run db:migrate
   npm run db:seed
   ```

4. **Start Development Servers:**
   ```bash
   npm run dev
   ```
   - Web App: `http://localhost:3000`
   - API Server: `http://localhost:5000/api/v1`
   - Admin Portal: `http://localhost:3000/admin`
