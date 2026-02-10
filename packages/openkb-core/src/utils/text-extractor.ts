/**
 * Recursively extract plain text from JSON content for FTS indexing.
 * Handles strings, numbers, booleans, arrays, and objects.
 */
export function extractText(value: unknown): string {
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (Array.isArray(value)) return value.map(extractText).join(' ');
  if (typeof value === 'object' && value !== null) {
    return Object.values(value).map(extractText).join(' ');
  }
  return '';
}
