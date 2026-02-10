# Codebase Summary

## Project Scope

**OpenKB v2.0.0**: Local-first Knowledge Base system with full MVP-2 features.

- **Total LOC**: ~4,874 lines of source code (excluding tests & node_modules)
- **Packages**: 5 (core, api, cli, ui, create-openkb)
- **Tests**: 135+ tests across all packages
- **Build time**: ~15 seconds (Turborepo cache aware)
- **Tech**: TypeScript, pnpm monorepo, Turborepo, SQLite, Hono, Astro, Preact

---

## Package Overview

### @openkb/core (~1,592 LOC)
**Purpose**: Database layer, schemas, and core business logic. Heart of the system.

**Database** (8 tables via Drizzle ORM):
- `knowledge_bases` — KB metadata (id, name, schema_version, timestamps)
- `sections` — Hierarchical content (id, kb_id, key, title, content, sort_order)
- `entries` — Individual data items within sections
- `changes` — Audit trail (type, section, detail, timestamp, source)
- `sources` — Import source tracking (type, path, last_ingested, status)
- `users` — User accounts (email, password hash, name, role)
- `sessions` — HttpOnly cookie sessions (7-day TTL)
- `api_keys` — API key auth (bcrypt hashed)
- `sections_fts` — FTS5 virtual table for full-text search

**Key Services** (in `src/services/`):
| Service | Purpose | LOC |
|---------|---------|-----|
| `kb-service.ts` | KB CRUD (getKB, createKB, updateKB, deleteKB) | 104 |
| `section-service.ts` | Section tree ops, nested CRUD | 144 |
| `search-service.ts` | FTS5 search with BM25 ranking | 111 |
| `import-service.ts` | JSON/YAML ingest with plugin hooks | 86 |
| `export-service.ts` | JSON/YAML export | 46 |
| `change-tracker.ts` | Audit trail logging | 77 |
| `user-service.ts` | User registration, RBAC | 97 |
| `api-key-service.ts` | API key generation + bcrypt auth | 114 |
| `session-service.ts` | Session creation + TTL expiry | 66 |

**Schemas** (in `src/schema/`):
- `kb-schema-v1.ts` — Zod validators for 8 KB section types

**Database Layer** (in `src/db/`):
- `connection.ts` — better-sqlite3 SQLite connection factory
- `migrate.ts` — Schema migrations + FTS5 virtual table setup
- `tables.ts` — Drizzle ORM table definitions

**Plugins** (in `src/plugins/`):
- `plugin-registry.ts` — Singleton hook registry
- `plugin-loader.ts` — ESM dynamic loader from `plugins/` folder
- `plugin-types.ts` — Hook interface definitions (8 lifecycle hooks)

**Utilities**:
- `text-extractor.ts` — JSON → plaintext for FTS indexing
- `demo-kb-data.ts` — Sample KB content for seeding

**Exports**:
```typescript
export type { DbInstance, KBDataV1, Section, Change, User, ApiKey }
export { createDb, initDatabase, getKB, searchKB, importKB, exportKB }
```

**Dependencies**: zod, drizzle-orm, better-sqlite3, yaml, bcrypt

---

### @openkb/api (~921 LOC)
**Purpose**: REST API server (port 4101). Thin HTTP layer over core services.

**Routes** (in `src/routes/`):
| Route | Method | Purpose | Auth |
|-------|--------|---------|------|
| `/auth/register` | POST | User registration | None |
| `/auth/login` | POST | Session login | None |
| `/auth/logout` | POST | Clear session | Session |
| `/kb/:kb_id` | GET | Full KB (JSON/YAML) | API key \| Session |
| `/kb/:kb_id/sections/:key` | GET | Single section | API key \| Session |
| `/search` | GET | FTS5 search | API key \| Session |
| `/ingest/folder` | POST | Import from local path | API key \| Session |
| `/ingest/url` | POST | Import from HTTP(S) URL | API key \| Session |
| `/changes` | GET | Audit trail queryable | API key \| Session |
| `/health` | GET | Liveness check (no auth) | None |
| `/llms.txt` | GET | LLM context format | None |

**Middleware Stack** (in `src/middleware/`):
| Middleware | Purpose | LOC |
|-----------|---------|-----|
| `auth-middleware.ts` | Session + API key validation | 47 |
| `rate-limiter.ts` | IP-based rate limiting | 43 |
| `role-guard.ts` | RBAC permission enforcement | 25 |
| `error-handler.ts` | Global exception + error masking | 26 |
| `cors-config.ts` | CORS allowlist setup | 18 |

**Utilities** (in `src/utils/`):
| Utility | Purpose | LOC |
|---------|---------|-----|
| `url-validator.ts` | SSRF prevention (IPv4/IPv6, DNS rebinding) | 94 |
| `path-validator.ts` | Path traversal prevention | 23 |
| `content-negotiation.ts` | JSON vs YAML response format | — |
| `llms-txt-generator.ts` | Generate LLM context format | — |

**App Factory** (`src/app.ts`):
- OpenAPIHono setup with middleware chain
- Route registration
- Content negotiation
- Error handling

**Server** (`src/index.ts`):
- Port 4101 (configurable)
- Graceful shutdown with connection draining
- Health check integration

**Dependencies**: hono, @hono/node-server, @openkb/core, yaml, zod, better-sqlite3

---

### @openkb/ui (~1,500 LOC)
**Purpose**: Web UI for KB viewing (port 4100). Astro 5 + Preact.

**Pages** (in `src/pages/`):
| Page | Purpose | LOC |
|------|---------|-----|
| `index.astro` | KB overview + section list | 197 |
| `sections/[section].astro` | Section detail view | 122 |
| `sections/index.astro` | All sections list | 91 |
| `changes.astro` | Change history / audit log | 160 |
| `sources.astro` | Ingestion source management | 140 |

**Components** (in `src/components/`):
| Component | Purpose | LOC |
|-----------|---------|-----|
| `search-widget.tsx` | Preact search (calls API `/search`) | 137 |
| `kb-tree-nav.astro` | Sidebar navigation | 81 |
| `section-renderer.astro` | Render section content | — |
| `header.astro` | Top navigation | — |
| `footer.astro` | Footer | — |
| `layout.astro` | Base HTML layout | — |

**Libraries** (in `src/lib/`):
| Library | Purpose | LOC |
|---------|---------|-----|
| `api-client.ts` | HTTP fetch wrapper (credentials, error handling) | 116 |
| `section-content-renderer.ts` | Recursive KB section renderer + XSS prevention | 177 |
| `format-helpers.ts` | Text formatting utilities (dates, text wrapping) | 63 |
| `html-sanitizer.ts` | DOMPurify integration | 17 |

**Configuration**:
- `astro.config.mjs` — Astro 5 config (Preact integration, port 4100)
- `tsconfig.json` — TypeScript strict mode

**Features**:
- Static generation with Preact hydration
- Server-side FTS5 search (not client-side Fuse.js)
- HTML sanitization via DOMPurify
- XSS prevention via escapeHtml() in section-content-renderer

**Dependencies**: astro, @astrojs/preact, preact, isomorphic-dompurify

---

### @openkb/cli (~617 LOC)
**Purpose**: Command-line interface for KB management (local/server startup).

**Commands** (in `src/commands/`):
| Command | Purpose | LOC |
|---------|---------|-----|
| `start-command.ts` | Start API + UI services + health check | 125 |
| `stop-command.ts` | Gracefully stop services | — |
| `status-command.ts` | Check if services running | — |
| `ingest-command.ts` | Import KB from local folder or URL | 105 |
| `export-command.ts` | Export KB to JSON/YAML | — |
| `doctor-command.ts` | System diagnostics | — |

**Utilities** (in `src/utils/`):
| Utility | Purpose | LOC |
|---------|---------|-----|
| `process-manager.ts` | Fork + manage child processes | 96 |
| `prerequisites-checker.ts` | Node.js version, ports, DB readiness | 69 |
| `output-formatter.ts` | Colored terminal output with tables | — |

**Entry Point**:
- `bin/openkb.js` — Registered in package.json `"bin"` field
- `src/index.ts` — Commander.js CLI factory

**Dependencies**: commander, chalk, cli-table3, ora, @openkb/core

---

### create-openkb (~244 LOC)
**Purpose**: Interactive npm scaffolder (`npx create-openkb@latest my-kb`).

**Flow**:
1. Prompt user for project name
2. Prompt for demo data seeding
3. Create directory structure
4. Copy template files
5. Run `npm install`
6. Initialize + seed database
7. Print next steps (run `npm run dev`)

**Modules** (in `src/`):
| Module | Purpose | LOC |
|--------|---------|-----|
| `index.ts` | Main orchestration | 66 |
| `prompts.ts` | Interactive questions via inquirer | 18 |
| `scaffolder.ts` | Directory + file generation | 29 |
| `templates.ts` | Template file content | 99 |
| `bootstrap.ts` | npm install + DB initialization | 32 |

**Entry Point**:
- `bin/create-openkb.js` — Entry for `npx` shebang

**No runtime dependencies** (CLI only, uses Node.js built-ins)

---

## Dependency Graph

```
User
 ↓
npx create-openkb@latest my-kb
 ↓
openkb-core (DB + services)
 ├── openkb-api (HTTP layer, port 4101)
 ├── openkb-cli (Command runner)
 └── openkb-ui (Web interface, port 4100)
```

**Import flow**:
- API & CLI both import services from `@openkb/core`
- UI calls API via `http://localhost:4101`
- All auth flows use sessions or API keys

---

## Build & Deployment System

**Monorepo Infrastructure**:
- **Workspace**: pnpm (defined in `pnpm-workspace.yaml`)
- **Build orchestration**: Turborepo (`turbo.json`)
- **TypeScript compiler**: tsup (core, api, cli), Astro (ui)

**Build Tasks** (from root):
```bash
npm run build        # Compile all packages
npm run dev          # Watch mode + auto-reload
npm run test         # Run all vitest suites
npm run lint         # Check code style
npm run clean        # Remove dist/ folders
```

**Build Outputs**:
- `packages/openkb-core/dist/index.js` (esm)
- `packages/openkb-api/dist/index.js` (esm, Node.js entry)
- `packages/openkb-cli/dist/index.js` (esm, registered as `openkb` command)
- `packages/openkb-ui/dist/client/` (static files, served by API in prod)

**Docker**:
- Multi-stage Dockerfile (builds monorepo, serves API + UI)
- docker-compose.yml for local dev (exposes ports 4100, 4101)
- Graceful shutdown with SIGTERM handling

---

## Testing Strategy

**Test Framework**: Vitest (ESM native)

**Test Suites** (135+ tests):
| Package | Test File | Tests | Coverage |
|---------|-----------|-------|----------|
| openkb-core | change-tracker.test.ts | ~30 | Audit tracking |
| openkb-core | export-import.test.ts | ~35 | JSON/YAML serialization |
| openkb-core | kb-service.test.ts | ~25 | CRUD operations |
| openkb-core | section-service.test.ts | ~20 | Section tree ops |
| openkb-core | schema-validation.test.ts | ~15 | Zod validation |
| openkb-api | kb-routes.test.ts | ~20 | GET endpoints |
| openkb-api | changes-routes.test.ts | ~15 | Audit endpoint |

**Test Patterns**:
- In-memory SQLite (`:memory:`) for isolation
- Zod parse validation tests
- HTTP status + response envelope verification
- Security tests (path traversal, SSRF, XSS)

---

## Key Architecture Decisions

| Decision | Trade-off | Rationale |
|----------|-----------|-----------|
| SQLite | Single instance, no scaling | Zero-config, portable, fast enough for MVP |
| Drizzle ORM | Another abstraction layer | Type-safe, no migrations, auto-migrations in code |
| Hono | Less popular than Express | Minimal, fast, better TypeScript DX, edge-friendly |
| Astro + Preact | New stack, smaller ecosystem | Best of static + interactive, Preact lightweight |
| FTS5 (not Elasticsearch) | Full-text only, no synonyms | Built into SQLite, no external service needed |
| pnpm + Turborepo | Less common than npm | Faster, better monorepo support, parallel builds |

---

## Configuration Files

| File | Purpose |
|------|---------|
| `package.json` (root) | Workspace scripts, shared deps |
| `pnpm-workspace.yaml` | Define 5 packages as workspace |
| `turbo.json` | Task orchestration + caching |
| `tsconfig.base.json` | Base TypeScript config |
| `vitest.config.ts` | Vitest + in-memory SQLite setup |
| `packages/*/tsconfig.json` | Package-specific overrides |
| `Dockerfile` | Multi-stage production build |
| `docker-compose.yml` | Local dev stack (API + UI) |

---

## Development Workflow

```bash
# 1. Setup
git clone <repo>
npm install          # Install all workspace deps

# 2. Development (watch mode)
npm run dev          # All packages in watch mode
# Open browser: http://localhost:4100 (UI)
#              http://localhost:4101 (API)

# 3. Build for production
npm run build        # Compile to dist/

# 4. Test
npm test             # All suites
npm test -- --watch # Watch mode

# 5. Run tests + build
npm run lint && npm run build && npm test

# 6. Deploy
npm run build
docker build -t openkb .
docker run -p 4101:4101 openkb
```

---

## Security by Design

**Authentication**:
- Session cookies (HttpOnly, Secure flags)
- API key with bcrypt hashing
- 7-day session TTL

**Authorization**:
- Role-based access (Admin, Editor, Viewer)
- Middleware guard on all protected routes

**Input Validation**:
- Zod parsing on all API inputs
- Path traversal prevention (path-validator.ts)
- SSRF prevention with DNS rebinding detection (url-validator.ts)

**Output Encoding**:
- HTML escape in section-content-renderer
- DOMPurify for HTML content sanitization
- API response envelope format

**Data Protection**:
- Atomic transactions for destructive ops
- Audit trail for all changes
- Error masking (hide implementation from clients)

---

## Performance Targets

| Metric | Target | Actual |
|--------|--------|--------|
| API response | < 100 ms | ~50 ms (1 MB KB) |
| Search latency | < 100 ms | ~30 ms (100 MB KB) |
| Startup | < 2 s | ~1.2 s |
| Memory (idle) | < 200 MB | ~150 MB |
| Build time | < 30 s | ~15 s |
| Database (demo) | < 100 KB | ~80 KB |

---

## Next Steps for Development

1. **Installation**: See `deployment-guide.md`
2. **Coding standards**: Follow `code-standards.md`
3. **Features**: Check `development-roadmap.md` for MVP-3 plans
4. **Security**: Review hardening in `system-architecture.md`
5. **Contributing**: Use TypeScript strict, ESM modules, Zod validation
