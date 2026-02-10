# System Architecture

## Package Dependency Graph

```
┌─────────────────┐
│  create-openkb  │  npm install, scaffold, seed DB
└────────┬────────┘
         │ depends on
┌────────▼────────┐
│  openkb-core    │  Schemas, DB, CRUD services
└────────┬────────┘
      ▲  │
      │  │
    ┌─┴──┴──┐
    │        │
┌───┴────┐  ┌┴────────────┐
│openkb- │  │openkb-api   │
│  cli   │  │(Hono server)│
└────────┘  └┬────────────┘
            │
        ┌───┴────────┐
        │ openkb-ui  │
        │(Astro+     │
        │ Preact)    │
        └────────────┘
```

## Data Flow

```
User → Web UI (4100)
       ↓
       REST API (4101)
       ├─ GET /kb/:org
       ├─ POST /ingest/folder
       ├─ POST /ingest/url
       └─ GET /changes
       ↓
       openkb-core (Services)
       ├─ KB Service (CRUD)
       ├─ Section Service (tree ops)
       ├─ Change Tracker (audit)
       └─ Import/Export Services
       ↓
       SQLite Database
       ├─ knowledge_bases
       ├─ sections
       ├─ entries
       ├─ changes
       └─ sources
```

## Database Schema (5 Tables)

### knowledge_bases
```
id (string, PK)      — Unique KB identifier
name (string)        — Display name
schema_version (string) — Version identifier
created_at (timestamp)
updated_at (timestamp)
```

### sections
```
id (string, PK)      — Unique section ID
kb_id (string, FK)   — Reference to KB
key (string)         — Section identifier (company_overview, products, etc.)
title (string)       — Display title
content (text/JSON)  — Section data (serialized)
sort_order (int)     — Display order
created_at (timestamp)
updated_at (timestamp)
Indexes: kb_id
```

### entries
```
id (string, PK)      — Entry identifier
section_id (string, FK) — Parent section
key (string)         — Entry key
value (text/JSON)    — Entry data (serialized)
sort_order (int)
created_at (timestamp)
updated_at (timestamp)
Indexes: section_id
```

### changes
```
id (int, PK, auto-increment)
kb_id (string, FK)   — Which KB was modified
type (string)        — 'create' | 'update' | 'delete' | 'import'
section (string)     — Affected section
detail (string)      — Description
timestamp (timestamp) — When it happened
source (string)      — 'api' | 'cli' | 'import' | etc.
Indexes: (kb_id, timestamp)
```

### sources
```
id (string, PK)      — Source identifier
kb_id (string, FK)   — Ingestion target
type (string)        — 'folder' | 'url' | 'manual'
path (string)        — Source location
last_ingested (timestamp)
status (string)      — 'active' | 'inactive'
```

## API Architecture

**Server**: Hono (lightweight REST framework)
**Port**: 4101 (configurable)
**Format**: JSON default, YAML on Accept header

**Response Envelope**: All responses wrapped in standardized format:
```json
{
  "data": {...},
  "meta": {
    "timestamp": "2026-02-10T10:00:00Z",
    "version": "v1"
  }
}
```

**Routes**:
- `/kb/*` — KB retrieval
- `/ingest/*` — Data import
- `/changes` — Audit trail
- `/health` — Liveness checks
- `/llms.txt` — LLM context format

**Middleware**:
- CORS: Allow browser + localhost origins
- Logger: Request/response logging
- Error Handler: Consistent error responses with internal detail masking
- Content Negotiation: JSON vs YAML
- Path Validation: Prevent path traversal attacks
- URL Validation: Prevent SSRF attacks with IPv4/IPv6 and DNS rebinding checks

**Security Enhancements** (Phase 1):
- HTML sanitization via DOMPurify integration
- Path traversal prevention in file operations
- SSRF protection with DNS rebinding detection
- Error handling masks internal implementation details
- Atomic transactions for KB and section deletes

## UI Architecture

**Framework**: Astro 5 (static site generator) + Preact (runtime)
**Port**: 4100
**Search**: Fuse.js (fuzzy search on client)

**Pages**:
- `/` — KB overview
- `/sections/[key]` — Section detail view
- `/changes` — Change history
- `/sources` — Ingestion sources

**Components**:
- `kb-tree-nav.astro` — Sidebar navigation
- `section-renderer.astro` — Section display
- `search-widget.tsx` — Preact search component
- `header.astro` / `footer.astro` — Layout

## Core Services

**@openkb/core exports**:

| Service | Purpose |
|---------|---------|
| `createDb(path)` | Initialize SQLite connection |
| `initDatabase(db)` | Run migrations, create tables |
| `getKB(db, id)` | Fetch full KB object |
| `getSection(db, kbId, key)` | Fetch single section |
| `importKB(db, kbId, data, format)` | Ingest JSON/YAML |
| `exportKB(db, kbId)` | Export to JSON |
| `trackChange(db, kbId, change)` | Log modification |
| `seedDemoKB(db)` | Populate demo data |

## Port Configuration

| Service | Port | Dev | Prod |
|---------|------|-----|------|
| UI | 4100 | `astro dev --port 4100` | Served by API |
| API | 4101 | `tsx watch src/index.ts` | `node dist/index.js` |

In **production**, API serves UI from `../openkb-ui/dist/client/` as static fallback.

## Build System

- **Monorepo**: pnpm workspaces (5 packages)
- **Task runner**: Turborepo (parallel builds)
- **Package builder**: tsup (TypeScript → JavaScript)
- **UI builder**: Astro build (SSR + static generation)
- **Dev server**: tsx watch (fast TypeScript reload)
