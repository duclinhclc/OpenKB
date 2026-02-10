# Code Standards & Guidelines

## TypeScript Configuration

All packages use **strict mode**:
```json
{
  "compilerOptions": {
    "strict": true,
    "module": "esnext",
    "target": "ES2020",
    "moduleResolution": "bundler"
  }
}
```

Enforced checks:
- `noImplicitAny: true` — No untyped `any`
- `strictNullChecks: true` — Null/undefined must be explicit
- `strictFunctionTypes: true` — Function param/return types enforced

## Module System

**All packages use ESM** (`"type": "module"`):
```typescript
// ✓ Correct
import { getKB } from '@openkb/core'
export function myFunction() { }

// ✗ Incorrect
const { getKB } = require('@openkb/core')
module.exports = { myFunction }
```

**Monorepo imports**:
```typescript
// Reference sibling packages
import { DbInstance } from '@openkb/core'  // Workspace alias
```

## File Naming

**TypeScript/JavaScript files**: kebab-case
```
✓ kb-service.ts
✓ export-service.ts
✓ error-handler.ts
✓ prerequisites-checker.ts

✗ KBService.ts
✗ ExportService.ts
```

**Configuration files**: Remain lowercase
```
package.json
tsconfig.json
turbo.json
vitest.config.ts
```

## File Size Limit: 200 Lines

Rationale: Easier to reason about, faster to read, encourages single responsibility.

**When to split**:
- File exceeds 200 LOC → Split into smaller modules
- Multiple concerns mixed → Separate by responsibility
- Multiple exports (> 3 functions) → Consider modularizing

**Example split**:
```
services/
├── kb-service.ts     (50 LOC) — CRUD operations
├── section-service.ts (60 LOC) — Section management
├── export-service.ts (70 LOC) — JSON/YAML export
└── index.ts          (10 LOC) — Re-export all
```

## Import Conventions

**Within package** (use relative paths):
```typescript
import { getKB } from './services/kb-service.js'
import type { DbInstance } from './db/index.js'
```

**Across packages** (use workspace aliases):
```typescript
import { createDb, getKB } from '@openkb/core'
```

**Always include file extension** (.js):
```typescript
// ✓ Correct (ESM compatible)
import { logger } from './middleware/logger.js'

// ✗ Incorrect (Node resolution fails)
import { logger } from './middleware/logger'
```

## Dependency Injection Pattern

Core services receive `db` as a parameter, not global:

```typescript
// ✓ Correct — DI pattern
export function createKBRoutes(db: DbInstance) {
  const app = new Hono()
  app.get('/:id', (c) => {
    const kb = getKB(db, c.req.param('id'))
    return c.json(kb)
  })
  return app
}

// ✗ Incorrect — Global state
let globalDb: DbInstance
export function createKBRoutes() {
  // depends on globalDb initialization order
}
```

**Benefits**:
- Testability: Inject test database in tests
- Clarity: Dependencies explicit in signatures
- Reusability: Routes work with any DbInstance

## Error Handling

Use try-catch for async operations, return errors in API responses:

```typescript
// API route example
app.post('/ingest/folder', async (c) => {
  try {
    const body = await c.req.json()
    const result = importKB(db, body.kb_id, data, 'json')
    return c.json({ status: 'ok', changes: result }, 200)
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Unknown'
    return c.json({ error: msg }, 500)
  }
})
```

**HTTP Status Codes**:
- `200` — Success
- `400` — Bad request (validation failed)
- `404` — Not found (KB/section doesn't exist)
- `500` — Server error (unexpected exception)

## Validation with Zod

All user input validated with Zod schemas:

```typescript
import { z } from 'zod'

const ImportSchema = z.object({
  path: z.string(),
  kb_id: z.string().optional().default('default'),
})

const body = await c.req.json()
const parsed = ImportSchema.safeParse(body)

if (!parsed.success) {
  return c.json({ error: 'Validation failed', details: parsed.error }, 400)
}

const { path, kb_id } = parsed.data  // Type-safe now
```

## Type Definitions

Export types from package root (`index.ts`):

```typescript
// packages/openkb-core/src/index.ts
export type { DbInstance, KBDataV1, Section } from './types.js'
export { createDb, initDatabase, getKB, importKB } from './db/index.js'
```

Consumers import both types and functions:
```typescript
import type { DbInstance } from '@openkb/core'
import { createDb } from '@openkb/core'
```

## Testing with Vitest

Test framework: **Vitest** (fast, ESM-native)

```typescript
import { describe, it, expect, beforeEach } from 'vitest'

describe('KB Service', () => {
  let db: DbInstance
  beforeEach(() => {
    db = createDb(':memory:')  // In-memory for tests
    initDatabase(db)
  })

  it('should create a KB', () => {
    const kb = createKB(db, { name: 'Test' })
    expect(kb.id).toBeDefined()
  })
})
```

Run tests:
```bash
npm test                 # All packages
npm test -- packages/openkb-core  # Single package
npm test -- --watch     # Watch mode
```

## Build & Cleanup

Each package includes build scripts:

```bash
npm run build   # Compile TypeScript → dist/
npm run dev     # Watch mode development
npm run clean   # Remove dist/ folder
```

**Build output**:
- `dist/index.js` — CommonJS or ESM (depends on tsup config)
- `dist/index.d.ts` — TypeScript definitions
- Ready for npm publish or consumption via workspace

## Code Comments

Use comments sparingly (code should be self-documenting):

```typescript
// ✓ Good — explains WHY, not WHAT
// Sort by creation date descending to show newest first
const sorted = sections.sort((a, b) => b.createdAt - a.createdAt)

// ✗ Bad — explains WHAT (obvious from code)
// Sort the sections array
const sorted = sections.sort((a, b) => b.createdAt - a.createdAt)
```

For functions, use JSDoc for public APIs:

```typescript
/**
 * Retrieve a knowledge base by ID.
 * @param db Database connection
 * @param kbId Knowledge base identifier
 * @returns KB object or null if not found
 */
export function getKB(db: DbInstance, kbId: string): KBDataV1 | null {
  // implementation
}
```

## No External Dependencies (Keep Minimal)

Core philosophy: Minimize dependencies.

**Allowed core dependencies**:
- `zod` — Validation
- `drizzle-orm` — Database abstraction
- `better-sqlite3` — SQLite driver
- `yaml` — YAML parsing
- `hono` — REST framework
- `astro` — UI framework
- `preact` — UI runtime
- `fuse.js` — Search

**Avoid**:
- Lodash, underscore — Use native JS
- date-fns, moment — Use native Date
- axios — Use native fetch
- Class decorators — Use composition

## Linting & Formatting

Run before commit:
```bash
npm run lint     # Check style
npm run build    # Verify compilation
npm test         # Ensure tests pass
```

No automatic formatting enforced (prioritize code readability over strict rules).
