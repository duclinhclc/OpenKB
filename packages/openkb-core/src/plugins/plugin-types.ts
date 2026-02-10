/**
 * Type definitions for the OpenKB plugin system.
 * Plugins register hook handlers that execute before/after CRUD operations.
 */

export type HookName =
  | 'section:before-create' | 'section:after-create'
  | 'section:before-update' | 'section:after-update'
  | 'section:before-delete' | 'section:after-delete'
  | 'ingest:before-parse'   | 'ingest:after-parse';

export interface HookContext {
  kbId: string;
  sectionKey?: string;
  data?: unknown;
  [key: string]: unknown;
}

export type HookHandler = (ctx: HookContext) => Promise<HookContext> | HookContext;

export interface PluginManifest {
  name: string;
  version: string;
  description?: string;
  hooks: Record<string, { before?: string[]; after?: string[] }>;
  sectionSchemas?: Record<string, unknown>;
}

export interface LoadedPlugin {
  manifest: PluginManifest;
  hooks: Map<HookName, HookHandler>;
}
