# Deployment & Installation Guide

## Prerequisites

- **Node.js**: >= 20.x (check with `node --version`)
- **npm/pnpm**: Bundled with Node.js
- **Ports available**: 4100 (UI), 4101 (API)
- **Storage**: ~100 KB for minimal KB, ~1 MB for large KB

## Quick Start (Recommended)

One-command installation with interactive setup:

```bash
npx create-openkb@latest my-kb
cd my-kb
npm install
npm run dev
```

This will:
1. Create `my-kb/` directory
2. Copy template files + `package.json`
3. Ask if you want to seed demo data
4. Initialize SQLite database
5. Start dev server (UI on 4100, API on 4101)

Open browser: http://localhost:4100

## Manual Setup

For advanced users or existing projects:

```bash
# 1. Clone or download the monorepo
git clone https://github.com/openkb/openkb.git
cd openkb

# 2. Install dependencies
npm install  # or: pnpm install

# 3. Build all packages
npm run build

# 4. Create KB database
node -e "const { createDb, initDatabase } = require('@openkb/core'); \
  const db = createDb('./my-kb.db'); \
  initDatabase(db); console.log('DB ready');"

# 5. Start services
npm run dev   # Terminal 1: watch mode
# In another terminal:
npm run start -- openkb-api    # API
npm run start -- openkb-ui     # UI
```

## Environment Variables

Create `.env` file in project root (optional):

```bash
# API Configuration
API_PORT=4101              # Default: 4101
API_HOST=0.0.0.0          # Listen address
NODE_ENV=production       # or: development

# Database
KB_DATABASE_PATH=./kb.db  # Path to SQLite file

# UI Configuration
UI_PORT=4100              # Default: 4100
UI_API_URL=http://localhost:4101  # API endpoint (for browser)
```

The API uses environment-aware defaults if not specified.

## Database

SQLite database file location:

```
Production (CLI):  ~/.openkb/kb.db  (Linux/Mac) or %APPDATA%\OpenKB\kb.db (Windows)
Development:      ./kb.db           (current directory)
Custom:           Set KB_DATABASE_PATH
```

**Initialize database**:
```typescript
import { createDb, initDatabase, seedDemoKB } from '@openkb/core'

const db = createDb('./my-kb.db')
initDatabase(db)           // Create tables
seedDemoKB(db)             // Optional: populate demo data
```

**Backup**:
```bash
cp ./kb.db ./kb-backup-$(date +%Y%m%d).db
```

## Ports Configuration

| Service | Port | Purpose | Configurable |
|---------|------|---------|-------------|
| Web UI | 4100 | Browser access | `UI_PORT` env var |
| REST API | 4101 | HTTP endpoints | `API_PORT` env var |

**Check if ports are free**:
```bash
# Linux/Mac
lsof -i :4100
lsof -i :4101

# Windows
netstat -ano | findstr :4100
```

## Running Services

### Development Mode

```bash
npm run dev
# Starts all packages in watch mode
# API: http://localhost:4101
# UI: http://localhost:4100
```

Watches source files, auto-recompiles on changes.

### Production Mode

**Build first**:
```bash
npm run build
# Compiles TypeScript → dist/ folders
```

**Start API** (serves both API + UI):
```bash
NODE_ENV=production node packages/openkb-api/dist/index.js
# Listens on 4101
# Serves UI from ../openkb-ui/dist/client/
```

**Access**:
- Browser: http://localhost:4101 (serves UI)
- API: http://localhost:4101/kb/default

## Using CLI

After installation, `openkb` command is available:

```bash
openkb start       # Start API + UI (background processes)
openkb stop        # Stop all services
openkb status      # Check if running
openkb doctor      # Diagnose setup issues
openkb ingest ./data  # Import KB from folder
openkb export ./backup.json  # Export to file
```

## Docker (Future)

Currently, OpenKB is designed for local deployment. Docker support planned for MVP-2.

For now, use native Node.js installation.

## Troubleshooting

### Port Already in Use

```bash
# Kill process on port 4101
# Linux/Mac
kill $(lsof -t -i :4101)

# Windows
taskkill /PID <PID> /F
```

Then restart with different port:
```bash
API_PORT=4102 npm run dev
```

### Database Lock

If you see "database is locked":
1. Stop all running OpenKB processes
2. Check for stale `*.db-wal` files: `rm kb.db-wal`
3. Restart

### Node.js Version Too Old

```bash
node --version
# Should be >= 20.0.0

# Update Node.js: https://nodejs.org
```

### Missing Dependencies

```bash
npm install
npm run build
```

## Performance Considerations

**Typical resource usage**:
- RAM: 100-150 MB (idle), 300 MB (peak)
- CPU: < 5% (idle)
- Disk: 50 KB (app) + KB size (database)

**Optimization for large KB** (> 10 MB):
- Add database indexes (Drizzle handles this)
- Use section-specific endpoints instead of full KB
- Client-side search with Fuse.js (already optimized)

## Scaling (MVP-2)

Future release will support:
- Docker containerization
- Multi-user authentication
- Real-time sync
- Cloud deployment templates
- Horizontal scaling

For now, OpenKB is single-deploy (1 KB per installation).

## Next Steps

1. **Import data**: Use `openkb ingest` or API `/ingest` endpoints
2. **Customize KB schema**: Modify in `packages/openkb-core/src/schema/`
3. **Add features**: Follow `code-standards.md`
4. **Deploy**: Use `npm run build` + container/hosting of choice
