/**
 * HTML sanitization wrapper using DOMPurify
 * Prevents XSS via stored content injection
 */
import DOMPurify from 'dompurify';

const ALLOWED_TAGS = [
  'p', 'h1', 'h2', 'h3', 'h4', 'strong', 'em',
  'ul', 'ol', 'li', 'table', 'thead', 'tbody', 'tr', 'th', 'td',
  'a', 'span', 'div', 'pre', 'code', 'br',
];

const ALLOWED_ATTR = ['class', 'href'];

export function sanitizeHtml(dirty: string): string {
  return DOMPurify.sanitize(dirty, { ALLOWED_TAGS, ALLOWED_ATTR });
}
