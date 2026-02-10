/**
 * Formatting utilities for dates, times, and text
 */

/**
 * Format Unix timestamp to human-readable date
 * @param timestamp - Unix timestamp in seconds or milliseconds
 * @returns Formatted date string like "Jan 15, 2025, 3:45 PM"
 */
export function formatDate(timestamp: number): string {
  // Handle both seconds and milliseconds
  const ms = timestamp > 10000000000 ? timestamp : timestamp * 1000;
  const date = new Date(ms);

  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
}

/**
 * Format Unix timestamp as relative time
 * @param timestamp - Unix timestamp in seconds or milliseconds
 * @returns Relative time string like "2 hours ago" or "just now"
 */
export function formatRelativeTime(timestamp: number): string {
  // Handle both seconds and milliseconds
  const ms = timestamp > 10000000000 ? timestamp : timestamp * 1000;
  const now = Date.now();
  const diff = now - ms;

  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const weeks = Math.floor(days / 7);
  const months = Math.floor(days / 30);
  const years = Math.floor(days / 365);

  if (seconds < 10) return 'just now';
  if (seconds < 60) return `${seconds}s ago`;
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  if (weeks < 4) return `${weeks}w ago`;
  if (months < 12) return `${months}mo ago`;
  return `${years}y ago`;
}

/**
 * Truncate string with ellipsis
 * @param str - String to truncate
 * @param maxLength - Maximum length before truncation
 * @returns Truncated string with "..." if needed
 */
export function truncate(str: string, maxLength: number): string {
  if (!str || str.length <= maxLength) return str;
  return str.slice(0, maxLength - 3) + '...';
}
