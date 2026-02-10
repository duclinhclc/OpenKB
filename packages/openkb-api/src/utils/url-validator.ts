/**
 * SSRF prevention for URL ingest
 * Validates URLs and blocks private/reserved IP ranges (IPv4 + IPv6)
 * Returns resolved IP to prevent DNS rebinding (TOCTOU)
 */
import { URL } from 'node:url';
import { lookup } from 'node:dns/promises';
import { isIPv4, isIPv6 } from 'node:net';

const PRIVATE_IPV4_RANGES = [
  /^127\./,
  /^10\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
  /^192\.168\./,
  /^0\./,
  /^169\.254\./,
];

/**
 * Check if an IP address is private/reserved
 * Handles both IPv4 and IPv6 addresses including mapped forms
 */
function isPrivateIP(address: string): boolean {
  // Handle IPv4-mapped IPv6 (e.g. ::ffff:127.0.0.1)
  if (address.startsWith('::ffff:')) {
    const ipv4Part = address.slice(7);
    if (isIPv4(ipv4Part)) {
      return PRIVATE_IPV4_RANGES.some(r => r.test(ipv4Part));
    }
  }

  if (isIPv4(address)) {
    return PRIVATE_IPV4_RANGES.some(r => r.test(address));
  }

  if (isIPv6(address)) {
    const normalized = address.toLowerCase();
    // Loopback ::1 and all representations
    if (normalized === '::1' || normalized === '0:0:0:0:0:0:0:1') return true;
    // Unspecified address
    if (normalized === '::' || normalized === '0:0:0:0:0:0:0:0') return true;
    // Link-local fe80::/10
    if (normalized.startsWith('fe8') || normalized.startsWith('fe9') ||
        normalized.startsWith('fea') || normalized.startsWith('feb')) return true;
    // Unique local fc00::/7
    if (normalized.startsWith('fc') || normalized.startsWith('fd')) return true;
    // IPv4-mapped ::ffff:0:0/96
    if (normalized.startsWith('::ffff:')) return true;
    return false;
  }

  // Unknown format — reject by default
  return true;
}

export interface ValidatedUrl {
  originalUrl: string;
  resolvedIP: string;
  hostname: string;
  port: string;
  protocol: string;
  pathname: string;
}

/**
 * Validate a URL for SSRF prevention
 * Returns resolved IP so caller can use it directly (prevents DNS rebinding)
 */
export async function validateIngestUrl(rawUrl: string): Promise<ValidatedUrl> {
  const parsed = new URL(rawUrl);

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('Only HTTP(S) URLs allowed');
  }

  if (parsed.hostname === 'localhost' || parsed.hostname === '[::1]') {
    throw new Error('Local URLs not allowed');
  }

  const { address } = await lookup(parsed.hostname);

  if (isPrivateIP(address)) {
    throw new Error('Private IP ranges not allowed');
  }

  return {
    originalUrl: rawUrl,
    resolvedIP: address,
    hostname: parsed.hostname,
    port: parsed.port,
    protocol: parsed.protocol,
    pathname: parsed.pathname + parsed.search,
  };
}
