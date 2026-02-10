# Codebase Summary

## Package Overview

### @openkb/core
**Purpose**: Schemas, database, and core business logic.

**Key files**:
- `src/schema/kb-schema-v1.ts` — Zod validation schemas for 8 KB sections
- `src/db/tables.ts` — Drizzle ORM table definitions (5 tables)
- `src/db/connection.ts` — SQLite connection factory
- `src/db/migrate.ts` — Database migrations
- `src/services/kb-service.ts` — CRUD operations (getKB, createKB, updateKB)
- `src/services/section-service.ts` — Section management
- `src/services/export-service.ts` — Export to JSON/YAML
- `src/services/import-service.ts` — Import from JSON/YAML
- `src/services/change-tracker.ts` — Audit trail logging
- `src/seed/demo-kb-data.ts` — Demo data fixture
- `src/index.ts` — Public API exports

**Exports**:
```typescript
// Types
export type { DbInstance, KBDataV1, Section, Change }
// Functions
export { createDb, initDatabase, getKB, importKB, exportKB, getChanges }
```

**Dependencies**: zod, drizzle-orm, better-sqlite3, yaml

---

### @openkb/api
**Purpose**: Hono REST API server (port 4101).

**Key files**:
- `src/app.ts` — Hono app factory with middleware + routes
- `src/routes/kb-routes.ts` — GET /kb/:org, /kb/:org/sections/:section
- `src/routes/ingest-routes.ts` — POST /ingest/folder, /ingest/url
- `src/routes/changes-routes.ts` — GET /changes
- `src/routes/health-routes.ts` — GET /health
- `src/middleware/cors-config.ts` — CORS headers
- `src/middleware/logger.ts` — Request/response logging
- `src/middleware/error-handler.ts` — Global error handler
- `src/utils/content-negotiation.ts` — JSON vs YAML response format
- `src/utils/llms-txt-generator.ts` — Generate LLM context format
- `src/index.ts` — Server entry point (port 4101)

**Routes**:
- `GET /kb/:org` — Full KB (negotiates JSON/YAML)
- `GET /kb/:org/sections/:section` — Single section
- `POST /ingest/folder` — Import from local folder
- `POST /ingest/url` — Import from HTTP(S) URL
- `GET /changes?kb_id=...` — Change history
- `GET /health` — Liveness check
- `GET /llms.txt?kb_id=...` — LLM context format

**Dependencies**: hono, @hono/node-server, @openkb/core, yaml, zod

---

### @openkb/ui
**Purpose**: Web UI for KB viewing and search (port 4100).

**Key files**:
- `src/pages/index.astro` — KB overview page
- `src/pages/sections/[section].astro` — Section detail view
- `src/pages/changes.astro` — Change history page
- `src/pages/sources.astro` — Ingestion sources page
- `src/components/kb-tree-nav.astro` — Sidebar navigation
- `src/components/search-widget.tsx` — Preact search (Fuse.js)
- `src/components/section-renderer.astro` — Section content display
- `src/lib/api-client.ts` — HTTP client to API
- `src/lib/format-helpers.ts` — Text formatting utilities
- `src/lib/section-content-renderer.ts` — Render KB sections
- `astro.config.mjs` — Astro configuration
- `package.json` — Dependencies

**Pages**:
- `/` — KB overview
- `/sections/[section]` — Section detail
- `/changes` — Change history
- `/sources` — Ingestion sources

**Dependencies**: astro, @astrojs/preact, preact, fuse.js

---

### @openkb/cli
**Purpose**: Command-line interface for local KB management.

**Key files**:
- `src/index.ts` — Commander.js CLI setup
- `src/commands/start-command.ts` — Start API + UI services
- `src/commands/stop-command.ts` — Stop running services
- `src/commands/status-command.ts` — Check service status
- `src/commands/export-command.ts` — Export KB to JSON
- `src/commands/ingest-command.ts` — Import from folder/URL
- `src/commands/doctor-command.ts` — Diagnose environment
- `src/utils/process-manager.ts` — Fork + manage processes
- `src/utils/prerequisites-checker.ts` — Check Node.js version, ports
- `src/utils/output-formatter.ts` — Formatted terminal output
- `bin/openkb.js` — Entry point for `openkb` command

**Commands**:
- `openkb start` — Start dev servers
- `openkb stop` — Stop services
- `openkb status` — Service status
- `openkb export <path>` — Export KB
- `openkb ingest <path>` — Import from folder
- `openkb doctor` — Check setup

**Dependencies**: commander, chalk, cli-table3, ora, @openkb/core

---

### create-openkb
**Purpose**: Interactive installer / scaffolder.

**Key files**:
- `bin/create-openkb.js` — Entry point for `npx create-openkb@latest`
- `src/index.ts` — Main installer flow
- `src/prompts.ts` — Interactive questions
- `src/scaffolder.ts` — Generate project files
- `src/templates.ts` — Template content
- `src/bootstrap.ts` — Run npm install + seed DB

**Flow**:
1. Ask user: project name, seed demo data
2. Create directory + copy template files
3. Run `npm install`
4. Initialize database (optionally seed)
5. Print next steps

**No runtime dependencies** (CLI only)

---

## Dependency Graph

```
User
 ↓
create-openkb (installer)
 ↓
openkb-core (core engine)
 ↑
 ├─ openkb-api (REST API, port 4101)
 ├─ openkb-cli (CLI commands)
 └─ openkb-ui (Web UI, port 4100)
```

## Build System

**Monorepo Setup**:
- **Workspaces**: pnpm (defined in `pnpm-workspace.yaml`)
- **Task orchestration**: Turborepo (`turbo.json`)
- **Build tasks**:
  - `npm run build` — Compile all packages in dependency order
  - `npm run dev` — Watch mode for all packages
  - `npm run test` — Test all packages
  - `npm run lint` — Lint all packages

**Package builders**:
- **openkb-core, openkb-api, openkb-cli**: `tsup` (TypeScript → JavaScript)
- **openkb-ui**: Astro build (SSR + static)

**Entry points**:
- `create-openkb`: `bin/create-openkb.js`
- `openkb-cli`: `bin/openkb.js` (registered in package.json `"bin"`)
- `openkb-api`: `dist/index.js` (server)
- `openkb-ui`: `dist/client/` (static files)

## Key Design Patterns

| Pattern | Usage |
|---------|-------|
| **Dependency Injection** | DB passed to service factories |
| **Service Layer** | CRUD logic separated from HTTP |
| **Content Negotiation** | JSON vs YAML based on Accept header |
| **Change Tracking** | Audit trail for all mutations |
| **Zod Validation** | Type-safe parsing at API boundaries |
| **Middleware Stack** | Hono middleware for cross-cutting concerns |

## File Size Distribution

```
openkb-core:   ~800 LOC (schemas, db, services)
openkb-api:    ~400 LOC (routes, middleware)
openkb-ui:     ~600 LOC (pages, components)
openkb-cli:    ~500 LOC (commands, utils)
create-openkb: ~300 LOC (installer)
─────────────
Total:        ~2,600 LOC (excluding node_modules, dist)
```

## Development Workflow

```bash
# 1. Clone and install
git clone <repo>
npm install  # pnpm installs all workspaces

# 2. Development
npm run dev          # Start all packages in watch mode
npm run build        # Full build

# 3. Test
npm test             # All tests

# 4. Deploy
npm run build        # Compile
node packages/openkb-api/dist/index.js  # Start API
```

## Configuration Files

| File | Purpose |
|------|---------|
| `package.json` | Root workspace definition |
| `pnpm-workspace.yaml` | Define workspace packages |
| `turbo.json` | Task orchestration (build, dev, test) |
| `tsconfig.base.json` | Base TypeScript config |
| `packages/*/tsconfig.json` | Package-specific overrides |
| `vitest.config.ts` | Test runner config |

## Next Steps for Development

See `deployment-guide.md` for installation, `code-standards.md` for style guide, and `development-roadmap.md` for planned features.
