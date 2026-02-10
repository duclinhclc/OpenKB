# Project Changelog

All notable changes to OpenKB are documented here. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

---

## [Unreleased]

### Planned (MVP-3)
- Real-time ingestion (watch folder for changes)
- OAuth2/SAML single sign-on
- Web deployment templates (Vercel, Railway, Heroku)
- Multi-tenant support
- Cloud storage integration (S3, GCS)

---

## [2.0.0] - MVP-2: Enhanced Features - 2026-02-10

### Added

#### Docker & Deployment
- **Dockerfile**: Multi-stage build optimized for pnpm monorepo
- **docker-compose.yml**: One-command local deployment setup
- **Health checks**: Integrated health endpoint for container orchestration
- **Graceful shutdown**: Proper SIGTERM handling with connection draining

#### Authentication & Authorization
- **User Management**: Email/password registration and login
- **Session Management**: HttpOnly cookie-based sessions with 7-day expiry
- **API Key Auth**: Token-based authentication for CLI and M2M integrations
- **RBAC**: Three-tier role system (Admin, Editor, Viewer)
- **Bootstrap**: First user automatically promoted to Admin

#### Full-Text Search
- **FTS5 Backend**: SQLite full-text search replacing client-side Fuse.js
- **Search API**: `GET /search?q=term&kb_id=...` endpoint with ranking and highlighting
- **BM25 Ranking**: Native ranking via FTS5 `bm25()` function
- **Auto-sync**: FTS index synchronized on section CRUD operations
- **Performance**: < 50ms search response for 100 MB KBs

#### API Documentation
- **OpenAPI 3.1 Spec**: Auto-generated spec from route definitions
- **Scalar UI**: Interactive API documentation at `/api/docs`
- **Schema Coverage**: All endpoints documented with request/response schemas
- **Zod Integration**: Leverage existing validation for docs generation

#### Plugin System
- **Hook-Based Architecture**: Lifecycle hooks for before/after CRUD operations
- **Dynamic ESM Loading**: Plugin discovery and lazy loading from `plugins/` directory
- **Plugin Manifest**: JSON-based plugin declaration with hooks and schemas
- **Custom Sections**: Extend KB schema with plugin-defined sections
- **Hook Ordering**: Declared dependencies between plugins for execution order

### Changed
- **Fuse.js Removal**: Replaced with server-side FTS5 search
- **Auth Middleware**: All routes require authentication except `/health` and `/llms.txt`
- **Plugin Integration**: Section service refactored to support async plugin hooks

### Security
- **Severity**: Medium
- **Scope**: All new features (auth, plugins, search)
- **CWE Coverage**: CWE-287 (Authentication), CWE-290 (Auth Bypass), CWE-352 (CSRF)
- **API Key Storage**: Bcrypt hashing with configurable work factor
- **Session Security**: HttpOnly, Secure flags on cookies, CSRF token validation

### Testing
- **Coverage**: 135+ tests maintained and extended
- **New Tests**: Auth, search, plugin lifecycle, FTS5 sync
- **Security Tests**: XSS, path traversal, SSRF, auth bypass scenarios

---

## [1.0.1] - Phase 1: Security Hardening - 2026-02-10

### Added

#### API Changes
- **Response Envelope**: All API responses now wrapped in standardized `{data, meta}` format for consistency and extensibility
- **API Documentation**: Security best practices added to code-standards.md

#### Security Utilities
- **Path Validator** (`packages/openkb-api/src/utils/path-validator.ts`): Prevents path traversal attacks in file operations
- **URL Validator** (`packages/openkb-api/src/utils/url-validator.ts`): SSRF prevention with IPv4/IPv6 validation and DNS rebinding detection

#### Content Security
- **HTML Sanitization**: DOMPurify integration for sanitizing user-provided HTML content
- **HTML Escaping**: Proper escaping in section-content-renderer.ts to prevent XSS

#### Database Operations
- **Atomic Transactions**: KB and section deletes wrapped in transactions for data consistency
- **Query Parameter Clamping**: Limit parameter restricted to range [1, 500] to prevent abuse

### Changed
- **Breaking Change**: All API endpoints now return `{data, meta}` envelope instead of flat responses
  - Migration required for existing API clients
  - `meta` object includes timestamp and API version
- **Error Handling**: Internal error details masked from client responses; detailed logs available server-side
- **Security Middleware**: Enhanced middleware pipeline with path and URL validation

### Fixed
- Fixed potential path traversal vulnerabilities in folder import operations
- Fixed potential SSRF attacks via URL ingestion
- Improved error response consistency

### Security
- **Severity**: Medium
- **Scope**: API routes, file operations, URL handling
- **CWE Coverage**: CWE-22 (Path Traversal), CWE-918 (SSRF), CWE-79 (XSS)
- **Recommended Action**: Update API clients to handle new response envelope format

---

## [1.0.0] - MVP-1: Core KB System - 2026-02-10

### Added

#### Core Features
- **Web UI**: Astro + Preact based interface with responsive design
  - KB overview and navigation
  - Section detail view with search
  - Change history viewer
  - Source ingestion management

- **REST API**: Hono server providing comprehensive KB access
  - `/kb/*` endpoints for KB retrieval
  - `/ingest/*` endpoints for data import (folder and URL)
  - `/changes` endpoint for audit trail
  - `/health` endpoint for liveness checks
  - `/llms.txt` endpoint for LLM integration

- **CLI Tool**: Command-line interface for KB management
  - `start` — Start API and UI servers
  - `stop` — Stop running servers
  - `status` — Check server status
  - `export` — Export KB to JSON/YAML
  - `ingest` — Import from folder or URL
  - `doctor` — System health check and diagnostics

- **Database**: SQLite schema with 5 tables
  - knowledge_bases — KB metadata and versioning
  - sections — Hierarchical content structure
  - entries — Individual data entries
  - changes — Audit trail
  - sources — Import source tracking

- **Schema v1**: 8 core sections
  - Company Overview
  - Products & Services
  - Technology Stack
  - Operations
  - Sales & Pricing
  - Projects & Roadmap
  - Decisions & Architecture
  - AI Notes & Prompts

#### Import/Export
- JSON import and export
- YAML import and export
- Local folder ingestion
- HTTP(S) URL ingestion
- Format auto-detection

#### Change Tracking
- Automatic audit trail with timestamps
- Change source tracking (api, cli, import)
- Change type classification (create, update, delete, import)
- Queryable change history via API

#### Project Structure
- TypeScript monorepo with pnpm workspaces
- Turborepo for parallel builds
- 5 packages: core, api, cli, ui, create-openkb
- ESM modules throughout
- TypeScript strict mode enforcement

### Performance Metrics
- Database size: < 100 KB for demo KB
- API response time: < 100ms for 1 MB KB
- Startup time: ~ 1.2 seconds
- Memory usage: ~ 150 MB (idle)
- Build time: ~ 15 seconds

### Documentation
- System architecture overview
- Code standards and conventions
- Development roadmap and milestones
- Project overview and PDR
- Comprehensive API documentation
- CLI usage guide
- Getting started guide

### Testing
- Unit tests for core services
- Integration tests for API routes
- Test coverage > 65%
- Vitest framework throughout

---

## Known Issues (1.0.0)

- Single KB per install limitation (multi-tenant planned for MVP-2)
- No authentication or authorization (planned for MVP-2)
- File-based storage only (Postgres option planned for MVP-2)
- Client-side search only (backend search planned for MVP-2)
- No real-time sync (WebSocket support planned for MVP-2)

---

## Deployment

### Supported Platforms
- Linux (x64)
- macOS (x64, ARM64)
- Windows (x64)

### Requirements
- Node.js >= 20.x
- npm or pnpm

### Upgrade Path
1. Backup current KB database
2. Update package: `npm install openkb@latest`
3. For v1.0.0 to 1.0.1: Update API client to handle new response format
4. Restart services: `openkb start`

---

## Contributors

OpenKB is developed and maintained by the OpenKB team with community contributions.

---

## License

See LICENSE file in root directory.
