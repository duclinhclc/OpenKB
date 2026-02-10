# OpenKB — Project Overview & PDR

## Project Goals

OpenKB is a local-first Knowledge Base system designed for organizations and AI-assisted workflows. It provides:

- **Self-hosted**: Data stays local (SQLite file), no cloud dependencies
- **Human-friendly**: Intuitive web UI with search and navigation
- **AI-ready**: REST API + `llms.txt` format for LLM integration
- **Developer tooling**: CLI for automation, import/export workflows

## Key Features

| Feature | Status | Description |
|---------|--------|-------------|
| Web UI | MVP-1 | Astro + Preact, search with Fuse.js |
| REST API | MVP-1 | Hono server, JSON/YAML endpoints |
| CLI | MVP-1 | start/stop/status/export/ingest/doctor commands |
| Change Tracking | MVP-1 | Audit trail with timestamps and sources |
| Schema v1 | MVP-1 | 8 core sections + extensible design |
| Import/Export | MVP-1 | JSON, YAML, local folder, HTTP(S) URLs |
| Installer | MVP-1 | `npx create-openkb@latest` with prompts |

## Target Users

- **Teams**: Document company knowledge, decisions, tech stack
- **Solo founders**: Personal KB + API for AI automation
- **AI agents**: Fetch KB via REST API, inject into LLM context
- **DevOps**: Local deployment, CLI-driven workflows

## MVP-1 Scope (Current)

**In scope:**
- Single KB per install (default org)
- File-based SQLite storage
- 8 core sections (company, products, tech, ops, sales, projects, decisions, AI notes)
- REST API (KB read, section read, ingest folder/URL, change history)
- Web UI (view KB, search, navigate sections)
- CLI (start/stop/status/export/ingest/doctor)
- Change tracking (automatic audit trail)
- JSON/YAML import and export

**Out of scope:**
- Multi-tenant (each deploy = 1 KB)
- Authentication / authorization
- Real-time sync
- Plugins / extensions
- Docker images
- Cloud hosting

## Success Metrics (MVP-1)

- [ ] Zero dependencies on external APIs (fully local)
- [ ] Database < 100 KB for demo KB
- [ ] API response time < 100ms for 1 MB KB
- [ ] Build artifact < 50 MB (monorepo + all packages)
- [ ] Documentation covers all CLI commands + API endpoints
- [ ] E2E workflow: create KB → ingest folder → view in UI → export → works

## Technical Constraints

- **Node.js**: >= 20.x required
- **Storage**: Single SQLite file (portable)
- **Runtime**: CPU < 100MB RAM idle (API + UI combined)
- **ESM modules**: All packages use `"type": "module"`
- **TypeScript strict mode**: All packages
