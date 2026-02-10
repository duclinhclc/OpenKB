import YAML from 'yaml';
import type { DbInstance } from '../db/connection.js';
import { KBSchemaV1 } from '../schema/kb-schema-v1.js';
import { upsertSection } from './section-service.js';
import { trackChange } from './change-tracker.js';
import { pluginRegistry } from '../plugins/plugin-registry.js';

export type ImportFormat = 'json' | 'yaml';

/**
 * Import data into a knowledge base.
 * Async because upsertSection is async (plugin hooks).
 */
export async function importKB(
  db: DbInstance,
  kbId: string,
  data: unknown,
  format: ImportFormat
): Promise<void> {
  let parsed: unknown;

  // Parse based on format
  if (format === 'yaml') {
    if (typeof data !== 'string') {
      throw new Error('YAML import requires string input');
    }
    parsed = YAML.parse(data);
  } else {
    if (typeof data === 'string') {
      parsed = JSON.parse(data);
    } else {
      parsed = data;
    }
  }

  // Handle wrapped format (with metadata)
  let kbData = parsed;
  if (
    typeof parsed === 'object' &&
    parsed !== null &&
    'metadata' in parsed &&
    'data' in parsed
  ) {
    kbData = (parsed as { data: unknown }).data;
  }

  // Before parse hook
  const ctx = await pluginRegistry.executeHook('ingest:before-parse', {
    kbId, data: kbData,
  });
  kbData = ctx.data ?? kbData;

  // Validate against schema
  const validated = KBSchemaV1.parse(kbData);

  // After parse hook
  await pluginRegistry.executeHook('ingest:after-parse', {
    kbId, data: validated,
  });

  // Import each section
  const sectionMap: Record<string, { title: string; content: unknown }> = {
    company_overview: { title: 'Company Overview', content: validated.company_overview },
    products: { title: 'Products', content: validated.products },
    technology: { title: 'Technology', content: validated.technology },
    operations: { title: 'Operations', content: validated.operations },
    sales_marketing: { title: 'Sales & Marketing', content: validated.sales_marketing },
    projects: { title: 'Projects', content: validated.projects },
    decisions: { title: 'Decisions', content: validated.decisions },
    ai_notes: { title: 'AI Notes', content: validated.ai_notes },
  };

  // Upsert each section (await async calls)
  for (const [key, { title, content }] of Object.entries(sectionMap)) {
    await upsertSection(db, kbId, key, title, content);
  }

  // Handle custom sections (from catchall)
  for (const [key, value] of Object.entries(validated)) {
    if (!sectionMap[key]) {
      await upsertSection(db, kbId, key, key, value);
    }
  }

  trackChange(db, kbId, 'import', null, `Imported KB data (${format} format)`);
}
