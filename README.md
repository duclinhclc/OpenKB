# OpenKB — Knowledge Base for Humans & AI

A local-first Knowledge Base system with intuitive UI, REST API, and CLI tools. Built with TypeScript, SQLite, and modern web technologies.

## Quick Start

```bash
npx create-openkb@latest my-kb
cd my-kb && npm install
npm run dev
```

Open browser: UI at http://localhost:4100, API at http://localhost:4101

## What You Get

| Component | Port | Purpose |
|-----------|------|---------|
| **Web UI** | 4100 | Interactive KB viewer with search (Astro + Preact) |
| **REST API** | 4101 | JSON/YAML endpoints for KB data, ingestion, changes |
| **CLI** | — | Local commands: start, stop, export, ingest, doctor |
| **Database** | — | SQLite file-based storage (~5 KB minimal) |

## CLI Commands

```bash
openkb start              # Start API + UI services
openkb stop               # Stop running services
openkb status             # Check service status
openkb ingest <path>      # Import KB from JSON/YAML files
openkb export <path>      # Export KB to JSON file
openkb doctor             # Diagnose setup issues
```

## KB Schema v1

Core sections stored in SQLite:

- **company_overview** — Vision, mission, values, org structure
- **products** — Product catalog with status + roadmap
- **technology** — Architecture docs + tech stack
- **operations** — SOPs and workflows
- **sales_marketing** — ICP, pricing, go-to-market strategy
- **projects** — Active projects + timeline
- **decisions** — Decision log with owner + date
- **ai_notes** — AI usage guidelines + context limits

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/kb/:org_id` | Fetch full KB (JSON or YAML) |
| `GET` | `/kb/:org_id/sections/:key` | Get single section |
| `POST` | `/ingest/folder` | Import from local folder |
| `POST` | `/ingest/url` | Import from HTTP(S) URL |
| `GET` | `/changes` | View KB change history |
| `GET` | `/health` | Service health check |
| `GET` | `/llms.txt` | LLM-friendly format |

## Architecture (ASCII)

```
┌─────────────┐
│   Web UI    │  Astro + Preact (4100)
│ (Fuse.js)   │  Search, navigation, viewer
└──────┬──────┘
       │ HTTP
┌──────▼──────────────────┐
│  REST API (Hono)        │  (4101)
│  ├─ KB routes           │  GET /kb/*
│  ├─ Ingest routes       │  POST /ingest/*
│  ├─ Changes routes      │  GET /changes
│  └─ Health checks       │  GET /health
└──────┬──────────────────┘
       │
┌──────▼──────────────────┐
│  Core Services          │  @openkb/core
│  ├─ KB service          │  Create, read, update KB
│  ├─ Section service     │  Manage sections
│  ├─ Export/Import       │  JSON/YAML format
│  ├─ Change tracker      │  Audit trail
│  └─ DB connection       │  better-sqlite3
└──────┬──────────────────┘
       │
┌──────▼──────────────────┐
│  SQLite Database        │  Local file-based
│  ├─ knowledge_bases     │
│  ├─ sections            │
│  ├─ entries             │
│  ├─ changes             │
│  └─ sources             │
└─────────────────────────┘

CLI: openkb / start / stop / export / ingest
```

## Tech Stack

- **Language:** TypeScript 5.7
- **Monorepo:** pnpm workspaces + Turborepo
- **Core:** Zod (validation) + Drizzle ORM
- **Database:** better-sqlite3
- **API:** Hono (minimal REST framework)
- **UI:** Astro 5 + Preact + Fuse.js (search)
- **Build:** tsup + Astro builder
- **CLI:** Commander.js
- **Docs:** Markdown

## License

MIT — Use freely in personal and commercial projects
