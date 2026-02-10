/**
 * Plugin loader — discovers plugin directories, reads manifests,
 * dynamically imports ESM modules, and registers with the plugin registry.
 */
import { readdir, readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import type { PluginManifest, LoadedPlugin, HookName, HookHandler } from './plugin-types.js';
import { pluginRegistry } from './plugin-registry.js';

/**
 * Load all plugins from a directory. Each subdirectory must contain
 * a manifest.json and an index.js with exported hook handlers.
 */
export async function loadPlugins(pluginsDir: string): Promise<void> {
  let entries;
  try {
    entries = await readdir(pluginsDir, { withFileTypes: true });
  } catch {
    // No plugins directory — skip silently
    return;
  }

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;

    const pluginPath = join(pluginsDir, entry.name);
    try {
      const manifestPath = join(pluginPath, 'manifest.json');
      const manifestRaw = await readFile(manifestPath, 'utf-8');
      const manifest: PluginManifest = JSON.parse(manifestRaw);

      // Dynamic import of plugin ESM module
      const modulePath = resolve(join(pluginPath, 'index.js'));
      const pluginModule = await import(modulePath);

      // Extract hook handlers declared in manifest
      const hooks = new Map<HookName, HookHandler>();
      for (const hookName of Object.keys(manifest.hooks)) {
        const handlerFn = pluginModule[hookName] || pluginModule.default?.[hookName];
        if (typeof handlerFn === 'function') {
          hooks.set(hookName as HookName, handlerFn);
        }
      }

      const loaded: LoadedPlugin = { manifest, hooks };
      pluginRegistry.register(loaded);
      console.log(`Loaded plugin: ${manifest.name} v${manifest.version}`);
    } catch (err) {
      console.error(`Failed to load plugin from ${pluginPath}:`, err);
      // Skip failed plugin, continue loading others
    }
  }
}
