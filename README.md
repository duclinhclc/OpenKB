# OpenKB — Local-First Knowledge Base

A **zero-config, self-hosted Knowledge Base** for teams and AI workflows. Built with TypeScript, SQLite, and modern open-source technologies.

**Features**: Multi-user auth + RBAC • FTS5 full-text search • REST API • Web UI • CLI tools • Docker support • Plugin system

## Quick Start

```bash
npx create-openkb@latest my-kb
cd my-kb && npm install
npm run dev
```

Open browser: **UI** at http://localhost:4100 | **API** at http://localhost:4101

## What You Get

| Component | Port | Details |
|-----------|------|---------|
| **Web UI** | 4100 | Astro + Preact: search, navigation, audit log, source management |
| **REST API** | 4101 | Hono: JSON/YAML endpoints, auth (session + API keys), FTS5 search |
| **CLI** | — | start/stop/status/ingest/export/doctor commands |
| **Database** | — | SQLite: 9 tables (users, sessions, KB, sections, FTS5, audit trail) |

## Key Features

- **Authentication**: Email/password + API key auth, role-based access (Admin/Editor/Viewer)
- **Full-Text Search**: SQLite FTS5 backend with BM25 ranking, < 50 ms response
- **Change Tracking**: Automatic audit trail with timestamps, sources, change types
- **Import/Export**: JSON, YAML, local folders, HTTP(S) URLs
- **Plugins**: ESM-based hook system for lifecycle customization
- **Security**: Path traversal & SSRF prevention, HTML sanitization, atomic transactions, error masking
- **Monitoring**: Health checks, diagnostics, graceful shutdown

## Core Sections (KB Schema v1)

- **company_overview** — Vision, mission, org structure
- **products** — Product catalog, status, roadmap
- **technology** — Architecture, tech stack, decisions
- **operations** — SOPs, processes, workflows
- **sales_marketing** — ICP, pricing, GTM strategy
- **projects** — Active initiatives, timelines
- **decisions** — Decision log with owner + rationale
- **ai_notes** — AI guidelines, context limits, prompts

## API Endpoints

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| `GET` | `/kb/:kb_id` | Session/API Key | Full KB (JSON/YAML) |
| `GET` | `/kb/:kb_id/sections/:key` | Session/API Key | Single section |
| `GET` | `/search?q=term` | Session/API Key | FTS5 search |
| `POST` | `/ingest/folder` | Session/API Key | Import from local path |
| `POST` | `/ingest/url` | Session/API Key | Import from HTTP(S) URL |
| `GET` | `/changes` | Session/API Key | Audit trail |
| `POST` | `/auth/register` | None | User registration |
| `POST` | `/auth/login` | None | Session login |
| `GET` | `/health` | None | Liveness check |
| `GET` | `/llms.txt` | None | LLM context format |

See `docs/system-architecture.md` for full API spec.

## Tech Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| **Language** | TypeScript 5.7 (strict mode) | Type safety, IDE support |
| **Monorepo** | pnpm + Turborepo | Fast parallel builds, dependency management |
| **Database** | SQLite + Drizzle ORM + better-sqlite3 | Zero-config, portable, no server |
| **API** | Hono | Minimal, fast, TypeScript-first, edge-friendly |
| **UI** | Astro 5 + Preact | Static generation + interactivity, lightweight |
| **Search** | SQLite FTS5 | Built-in, no external service, BM25 ranking |
| **Auth** | bcrypt + HttpOnly cookies | Secure, standard, battle-tested |
| **CLI** | Commander.js | Mature, intuitive CLI builder |
| **Testing** | Vitest | ESM native, fast, minimal config |

## Architecture Overview

```
┌──────────────────┐
│   Web UI (4100)  │  Astro + Preact
│  - Search        │  - Pages: /, /sections/*, /changes, /sources
│  - Navigation    │  - Components: search, nav, renderers
└────────┬─────────┘
         │ HTTP
┌────────▼──────────────────┐
│  REST API (4101)          │  Hono server
│  ├─ KB routes             │  GET /kb/*
│  ├─ Auth routes           │  POST /auth/*
│  ├─ Search endpoint       │  GET /search
│  ├─ Ingest routes         │  POST /ingest/*
│  ├─ Audit log             │  GET /changes
│  └─ Middleware            │  Auth, CORS, rate limit, error handler
└────────┬──────────────────┘
         │
┌────────▼──────────────────┐
│  Core Services            │  @openkb/core
│  ├─ KB service            │  CRUD, transactions
│  ├─ Section service       │  Tree operations
│  ├─ Search service        │  FTS5 + BM25
│  ├─ User service          │  RBAC, auth
│  ├─ Change tracker        │  Audit trail
│  ├─ Import/Export         │  JSON/YAML
│  └─ Plugin registry       │  Lifecycle hooks
└────────┬──────────────────┘
         │
┌────────▼──────────────────┐
│  SQLite Database          │  Local file (.db)
│  ├─ users, sessions       │  Auth tables
│  ├─ api_keys              │  Token management
│  ├─ knowledge_bases       │  KB metadata
│  ├─ sections, entries     │  Content hierarchy
│  ├─ changes               │  Audit trail
│  ├─ sources               │  Import tracking
│  └─ sections_fts          │  Full-text index
└───────────────────────────┘

CLI Commands:
openkb start    # Background services
openkb stop     # Graceful shutdown
openkb status   # Check status
openkb doctor   # Diagnostics
openkb ingest   # Import KB
openkb export   # Export KB
```

## Getting Started

### Installation

**Recommended** (interactive setup):
```bash
npx create-openkb@latest my-kb
cd my-kb && npm run dev
```

**Manual** (from monorepo):
```bash
git clone https://github.com/openkb/openkb.git
cd openkb
npm install && npm run build
npm run dev  # Watch mode
```

**Docker**:
```bash
docker build -t openkb .
docker run -p 4100:4100 -p 4101:4101 openkb
```

### First Steps

1. **Create account**: Register at http://localhost:4100/auth/register
2. **Import KB**: Use `openkb ingest ./my-data/` or API `/ingest/folder`
3. **Search**: Query KB via search widget or `GET /search?q=term`
4. **Audit**: View changes at http://localhost:4100/changes
5. **Export**: Use `openkb export ./backup.json` to save

## Documentation

- **[Deployment Guide](./docs/deployment-guide.md)** — Installation, env vars, Docker, troubleshooting
- **[Code Standards](./docs/code-standards.md)** — TypeScript, testing, security patterns
- **[System Architecture](./docs/system-architecture.md)** — Database schema, API design, middleware
- **[Codebase Summary](./docs/codebase-summary.md)** — Package breakdown, build system, workflows
- **[Project Overview & PDR](./docs/project-overview-pdr.md)** — Goals, scope, success metrics
- **[Development Roadmap](./docs/development-roadmap.md)** — MVP status, milestones, future work
- **[Project Changelog](./docs/project-changelog.md)** — Version history, breaking changes

## Performance & Scaling

| Metric | Target | Actual (v2.0.0) |
|--------|--------|-----------------|
| API response | < 100 ms | ~50 ms (1 MB KB) |
| Search latency | < 100 ms | ~30 ms (100 MB KB) |
| Startup time | < 2 s | ~1.2 s |
| Memory (idle) | < 200 MB | ~150 MB |
| Build time | < 30 s | ~15 s |
| Database (demo) | < 100 KB | ~80 KB |

**Limitations (by design)**:
- Single KB per install (multi-tenant planned for MVP-3)
- SQLite file-based (Postgres option planned for MVP-3)
- Manual ingestion (auto-watch planned for MVP-3)

## Security

**Built-in**:
- User authentication (email/password, API keys with bcrypt)
- Role-based access control (Admin, Editor, Viewer)
- HTTPS-ready (reverse proxy recommended for prod)
- Path traversal prevention
- SSRF protection with DNS rebinding detection
- HTML sanitization via DOMPurify
- Atomic transactions for data consistency
- Error masking (no stack traces to clients)
- Rate limiting by IP address
- Session TTL (7 days configurable)

**Recommendations**:
- Deploy behind reverse proxy (nginx, Cloudflare)
- Use environment variables for secrets (no hardcoding)
- Regular database backups
- Keep Node.js and dependencies updated
- Monitor audit logs for suspicious activity

## Development

**Requirements**:
- Node.js >= 20.x
- pnpm (or npm)
- ~500 MB disk space (source + node_modules)

**Workflow**:
```bash
npm install              # Install all packages
npm run dev              # Watch mode (all packages)
npm run build            # Compile TypeScript
npm test                 # Run test suite (135+ tests)
npm run lint             # Check code style

# Individual package testing
npm test -- packages/openkb-core
npm test -- --watch      # Watch mode tests
```

**Code Quality**:
- TypeScript strict mode enforced
- ESM modules throughout
- Zod validation on all inputs
- Unit + integration tests
- Security-focused patterns (see `code-standards.md`)

## Contributing

Contributions welcome! Please:
1. Read `.claude/rules/` for project workflows
2. Follow TypeScript strict mode + ESM patterns
3. Write tests for new features
4. Update documentation
5. Use conventional commit messages

See `CONTRIBUTING.md` (planned) for full guidelines.

## License

MIT — Use freely in personal, commercial, and open-source projects

## Status

**v2.0.0** (MVP-2): Production-ready with full auth, search, and Docker support
- 5 packages, ~4,874 LOC
- 135+ tests with security coverage
- Docker multi-stage build
- See `development-roadmap.md` for MVP-3 plans
