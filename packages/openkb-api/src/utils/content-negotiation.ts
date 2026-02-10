import type { Context } from 'hono';
import YAML from 'yaml';

/**
 * Negotiate content type based on Accept header and query params
 * Returns JSON by default, YAML when requested
 */
export function negotiate(c: Context, data: any) {
  // Check query param first
  const format = c.req.query('format');
  if (format === 'yaml') {
    return c.text(YAML.stringify(data), 200, {
      'Content-Type': 'application/yaml',
    });
  }

  // Check Accept header
  const accept = c.req.header('Accept') || '';
  if (accept.includes('application/yaml') || accept.includes('text/yaml')) {
    return c.text(YAML.stringify(data), 200, {
      'Content-Type': 'application/yaml',
    });
  }

  // Default to JSON
  return c.json(data);
}
