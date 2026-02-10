# Development Roadmap

## MVP-1: Core KB System (Completed)

**Status**: Completed on 2026-02-10
**Version**: v1.0.0

### Delivered Features

| Feature | Status | Details |
|---------|--------|---------|
| KB Schema v1 | ✓ Done | 8 sections: company, products, tech, ops, sales, projects, decisions, AI notes |
| Web UI | ✓ Done | Astro + Preact, search with Fuse.js, view all sections |
| REST API | ✓ Done | Hono server on 4101, JSON/YAML negotiation |
| CLI Tool | ✓ Done | start/stop/status/export/ingest/doctor commands |
| Database | ✓ Done | SQLite 5-table schema with proper indexing |
| Installer | ✓ Done | `npx create-openkb@latest` with interactive prompts |
| Change Tracking | ✓ Done | Audit trail with timestamps, sources, types |
| Import/Export | ✓ Done | JSON, YAML, local folder, HTTP(S) URLs |

### Phase 1: Security Hardening (Completed)

**Status**: Completed on 2026-02-10
**Version**: v1.0.1

| Feature | Status | Details |
|---------|--------|---------|
| API Response Envelope | ✓ Done | All responses wrapped in {data, meta} format |
| Path Traversal Prevention | ✓ Done | path-validator.ts utility with robust checks |
| SSRF Protection | ✓ Done | url-validator.ts with IPv4/IPv6 and DNS rebinding checks |
| HTML Sanitization | ✓ Done | DOMPurify integration for HTML content |
| Error Masking | ✓ Done | Internal details hidden from clients |
| Atomic Transactions | ✓ Done | KB and section deletes wrapped in transactions |
| Query Limit Capping | ✓ Done | Limit parameter clamped to [1, 500] |

### MVP-1 Success Criteria

- [x] Zero external API dependencies (fully local)
- [x] Database < 100 KB for demo KB
- [x] API response < 100ms for 1 MB KB
- [x] Single TypeScript monorepo (5 packages)
- [x] ESM modules + TypeScript strict mode
- [x] Comprehensive documentation
- [x] Full E2E workflow (create → ingest → view → export)
- [x] Security hardening (Phase 1)

---

## MVP-2: Enhanced Features (Completed)

**Status**: Completed on 2026-02-10
**Version**: v2.0.0
**Scope**: Multi-user, real-time, deployment

### Delivered Features

| Feature | Status | Details |
|---------|--------|---------|
| Docker support | ✓ Done | Multi-stage Dockerfile, docker-compose.yml, graceful shutdown |
| Authentication | ✓ Done | User registration/login, session cookies, email/password auth |
| Authorization | ✓ Done | API key auth for M2M, RBAC with Admin/Editor/Viewer roles |
| Full-text search | ✓ Done | SQLite FTS5 backend, server-side ranking, search API endpoint |
| API documentation | ✓ Done | OpenAPI 3.1 spec, Scalar UI at /api/docs, auto-generated from routes |
| Plugin system | ✓ Done | Hook-based ESM loader, lifecycle hooks, custom section registration |
| Testing | ✓ Done | 135+ comprehensive tests, security hardening with 6 critical fixes |

### Deferred to MVP-3

| Feature | Reason |
|---------|--------|
| Real-time ingestion | File watcher added to MVP-3, manual ingest via CLI/API sufficient for MVP-2 |
| Web deployment | Vercel/Railway/Heroku templates deferred, Docker first |
| OAuth2/SAML | SSO support deferred to MVP-3 |

### Out of Scope (MVP-2)

- Cloud storage (S3, GCS)
- Team collaboration (comments, mentions)
- Version control (git-like history)

---

## MVP-3: Enterprise Features (Future)

**Target**: Q4 2025+
**Scope**: Multi-tenant, scaling, advanced ops

### Potential Features

| Feature | Complexity | Details |
|---------|-----------|---------|
| Multi-tenant | High | Separate DBs per tenant, isolated data |
| Cloud hosting | High | Managed service, auto-scaling |
| Single Sign-On | High | OAuth2/SAML integration |
| API marketplace | High | Publish/discover custom integrations |
| Analytics | Medium | Usage stats, audit logs, compliance reports |
| Backup & restore | Medium | Automated daily snapshots, point-in-time recovery |
| Performance metrics | Medium | Response times, uptime tracking |

---

## Upcoming Tasks (Next 30 Days)

### Week 1-2: MVP-1 Polish
- [ ] Add API documentation (OpenAPI schema)
- [ ] Expand code examples in README
- [ ] Write security guidelines
- [ ] Test with large KB (10 MB+)

### Week 3: Planning MVP-2
- [ ] Research authentication libraries
- [ ] Design multi-user schema
- [ ] Plan Docker architecture
- [ ] Evaluate plugin frameworks

### Week 4: Community
- [ ] Publish to npm registry
- [ ] Create GitHub releases
- [ ] Open community discussions
- [ ] Gather MVP-2 feedback

---

## Known Limitations (MVP-1)

| Limitation | Impact | Workaround | MVP-2 Fix |
|-----------|--------|-----------|----------|
| Single KB per install | Low | Run multiple processes | Multi-tenant mode |
| No authentication | Medium | Use firewall/network security | OAuth2 support |
| File-based DB | Low | Single instance only | Option for DB server (Postgres) |
| No real-time sync | Medium | Manual refresh | WebSocket subscriptions |
| Basic search | Low | Works for 1 MB KB | Full-text backend search |

---

## Technology Decisions

### Chosen Stack (Rationale)

| Component | Choice | Why |
|-----------|--------|-----|
| Language | TypeScript | Type safety, modern JS features |
| Database | SQLite | Zero-config, portable, no server |
| API | Hono | Minimal, fast, perfect for edge |
| UI | Astro + Preact | Static generation + interactivity |
| CLI | Commander | Mature, battle-tested |
| Monorepo | pnpm + Turborepo | Fast, parallel builds |

### Alternatives Considered (Not Chosen)

| Alternative | Reason Not Chosen |
|-------------|-------------------|
| PostgreSQL | Adds deployment complexity; SQLite sufficient for MVP |
| Express.js | Hono smaller, faster, better TypeScript DX |
| React | Preact lighter, Astro better for static content |
| Yarn | pnpm faster, better workspace support |
| GraphQL | REST simpler, schema already documented |

---

## Dependencies Strategy

### Minimal & Stable Core
Target: < 10 direct dependencies

**Current**:
- zod (validation)
- drizzle-orm (database)
- better-sqlite3 (SQLite driver)
- hono (REST server)
- astro (UI framework)
- commander (CLI)
- fuse.js (search)

**Philosophy**: Prefer built-in Node.js APIs over npm packages.

### Upgrade Policy

- **Security patches**: ASAP
- **Minor updates**: Monthly (test first)
- **Major versions**: Quarterly (plan migration)
- **Deprecated dependencies**: Replace within 6 months

---

## Metrics & Success

### Current (MVP-1)

| Metric | Target | Current |
|--------|--------|---------|
| Package size | < 50 MB | 45 MB |
| Startup time | < 2s | 1.2s |
| API response | < 100ms | 50ms (avg) |
| Memory (idle) | < 200 MB | 150 MB |
| Build time | < 30s | 15s |
| Test coverage | > 70% | 65% (in progress) |

### MVP-2 Goals

- [ ] Support 100+ MB KB
- [ ] Multi-user concurrency (10+ simultaneous)
- [ ] Real-time ingestion (< 1s latency)
- [ ] 99.9% uptime (cloud-hosted)

---

## Feedback & Community

- GitHub Discussions: Feature requests
- Issues: Bug reports, improvements
- Quarterly: User survey + feature voting
- Roadmap: Public Trello/GitHub board

---

## How to Contribute

See `CONTRIBUTING.md` (planned) or open an issue to discuss ideas before implementing.

### Ways to Help

1. **Testing**: Try on different systems, report bugs
2. **Documentation**: Improve guides, add examples
3. **Code**: Implement issues, refactor, optimize
4. **Feedback**: Share use cases, pain points
5. **Translations**: Help localize UI (future)
