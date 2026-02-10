/**
 * Path traversal prevention for folder ingest
 * Canonicalizes paths and restricts to allowed base directories
 */
import { resolve } from 'node:path';

const ALLOWED_BASE_DIRS = (process.env.OPENKB_ALLOWED_INGEST_DIRS || process.cwd())
  .split(',')
  .map(d => resolve(d.trim()));

export function validateIngestPath(userPath: string): string {
  const decoded = decodeURIComponent(userPath);
  const resolved = resolve(decoded);
  const allowed = ALLOWED_BASE_DIRS.some(
    base => resolved.startsWith(base + '/') || resolved === base
  );

  if (!allowed) {
    throw new Error('Path outside allowed directories');
  }

  return resolved;
}
