import YAML from 'yaml';
import type { DbInstance } from '../db/connection.js';
import { getKB, getKBMeta } from './kb-service.js';

export type ExportFormat = 'json' | 'yaml';

export interface ExportedKB {
  metadata: {
    id: string;
    name: string;
    schema_version: string;
    exported_at: string;
  };
  data: unknown;
}

/**
 * Export a knowledge base to JSON or YAML format
 */
export function exportKB(db: DbInstance, kbId: string, format: ExportFormat): string {
  const meta = getKBMeta(db, kbId);
  if (!meta) {
    throw new Error(`Knowledge base not found: ${kbId}`);
  }

  const data = getKB(db, kbId);
  if (!data) {
    throw new Error(`Failed to load KB data: ${kbId}`);
  }

  const exported: ExportedKB = {
    metadata: {
      id: meta.id,
      name: meta.name,
      schema_version: meta.schemaVersion,
      exported_at: new Date().toISOString(),
    },
    data,
  };

  if (format === 'yaml') {
    return YAML.stringify(exported);
  }

  return JSON.stringify(exported, null, 2);
}
