# @openkb/core

Core knowledge base engine for OpenKB. Provides SQLite-backed storage, schema validation, and service layer for KB management.

## Features

- **Schema Validation**: Zod-based schema v1 with 8 standard sections + custom sections support
- **SQLite Storage**: Better-sqlite3 with WAL mode for concurrency
- **Service Layer**: CRUD operations for KB, sections, and change tracking
- **Import/Export**: JSON and YAML serialization with metadata
- **Demo Data**: Realistic fictional startup KB for testing
- **Type-Safe**: Full TypeScript support with generated declarations

## Installation

```bash
pnpm add @openkb/core
```

## Quick Start

```typescript
import {
  createDb,
  initDatabase,
  createKB,
  getKB,
  seedDemoKB,
} from '@openkb/core';

// Create database
const db = createDb('./data/my-kb.db');

// Initialize schema
initDatabase(db);

// Create a knowledge base
createKB(db, 'my-kb', 'My Knowledge Base');

// Or seed with demo data
seedDemoKB(db);

// Retrieve KB data
const kb = getKB(db, 'default');
console.log(kb.company_overview.mission);
```

## Architecture

```
@openkb/core
├── schema/          - Zod schemas (KBSchemaV1)
├── db/              - Drizzle tables + connection
├── services/        - KB, section, change tracking, import/export
└── seed/            - Demo data + seed runner
```

## Schema v1

Standard sections:
- `company_overview` - Vision, mission, values, organization
- `products` - Array of products with status
- `technology` - Architecture and tech stack
- `operations` - SOPs and workflows
- `sales_marketing` - ICP, pricing, strategy
- `projects` - Array of projects with status
- `decisions` - Decision log entries
- `ai_notes` - AI usage guidelines

Custom sections supported via catchall.

## Services

### KB Service
```typescript
import { createKB, getKB, getKBMeta, deleteKB } from '@openkb/core';
```

### Section Service
```typescript
import { upsertSection, getSection, deleteSection } from '@openkb/core';
```

### Change Tracking
```typescript
import { trackChange, getChanges, getRecentChanges } from '@openkb/core';
```

### Import/Export
```typescript
import { exportKB, importKB } from '@openkb/core';

const jsonData = exportKB(db, 'my-kb', 'json');
const yamlData = exportKB(db, 'my-kb', 'yaml');

importKB(db, 'my-kb', jsonData, 'json');
```

## Development

```bash
# Build
pnpm build

# Watch mode
pnpm dev

# Clean
pnpm clean
```

## License

MIT
