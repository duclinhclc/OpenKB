/**
 * API client for fetching OpenKB data from the API server
 * Base URL defaults to localhost:4101 but can be overridden via env var
 * All API responses use { data, meta } envelope — client unwraps .data
 */

const API_BASE_URL = import.meta.env.PUBLIC_API_URL || 'http://localhost:4101';

/** Default fetch options with credentials for session cookies */
const fetchOpts: RequestInit = { credentials: 'include' };

export interface KBData {
  name: string;
  schema_version: string;
  last_updated: number;
  sections: Record<string, any>;
}

export interface KBSection {
  title: string;
  content: any;
  last_updated?: number;
}

export interface Change {
  id: string;
  timestamp: number;
  type: 'create' | 'update' | 'delete';
  section: string;
  detail?: string;
  user?: string;
}

export interface ChangesResponse {
  changes: Change[];
  total: number;
}

/**
 * Fetch full KB data for an organization
 */
export async function fetchKB(org: string = 'default'): Promise<KBData | null> {
  try {
    const response = await fetch(`${API_BASE_URL}/kb/${org}`, fetchOpts);
    if (!response.ok) {
      console.error(`Failed to fetch KB: ${response.statusText}`);
      return null;
    }
    const envelope = await response.json();
    return envelope.data ?? envelope;
  } catch (error) {
    console.error('Error fetching KB:', error);
    return null;
  }
}

/**
 * Fetch a single section from the KB
 */
export async function fetchSection(org: string, section: string): Promise<any | null> {
  try {
    const response = await fetch(`${API_BASE_URL}/kb/${org}/sections/${section}`, fetchOpts);
    if (!response.ok) {
      console.error(`Failed to fetch section ${section}: ${response.statusText}`);
      return null;
    }
    const envelope = await response.json();
    return envelope.data ?? envelope;
  } catch (error) {
    console.error(`Error fetching section ${section}:`, error);
    return null;
  }
}

/**
 * Fetch changes feed
 */
export async function fetchChanges(opts: {
  kb_id?: string;
  limit?: number;
  offset?: number;
} = {}): Promise<ChangesResponse | null> {
  try {
    const params = new URLSearchParams({
      kb_id: opts.kb_id || 'default',
      limit: String(opts.limit || 50),
      offset: String(opts.offset || 0)
    });
    const response = await fetch(`${API_BASE_URL}/changes?${params}`, fetchOpts);
    if (!response.ok) {
      console.error(`Failed to fetch changes: ${response.statusText}`);
      return null;
    }
    const envelope = await response.json();
    return envelope.data ?? envelope;
  } catch (error) {
    console.error('Error fetching changes:', error);
    return null;
  }
}

/**
 * Fetch health check
 */
export async function fetchHealth(): Promise<{ status: string } | null> {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    if (!response.ok) {
      return null;
    }
    const envelope = await response.json();
    return envelope.data ?? envelope;
  } catch (error) {
    return null;
  }
}
