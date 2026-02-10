/**
 * Plugin registry — singleton that stores loaded plugins and executes hook chains.
 * Hook handlers run sequentially in registration order.
 * A single plugin failure is caught and logged, never crashes other plugins.
 */
import type { HookName, HookHandler, HookContext, LoadedPlugin } from './plugin-types.js';

class PluginRegistry {
  private plugins = new Map<string, LoadedPlugin>();
  private hookChains = new Map<HookName, Array<{ pluginName: string; handler: HookHandler }>>();

  /** Register a loaded plugin and rebuild hook chains */
  register(plugin: LoadedPlugin): void {
    this.plugins.set(plugin.manifest.name, plugin);
    this.rebuildChains();
  }

  /** Execute all handlers for a given hook in order, passing context through */
  async executeHook(hookName: HookName, ctx: HookContext): Promise<HookContext> {
    const chain = this.hookChains.get(hookName);
    if (!chain || chain.length === 0) return ctx;

    let result = ctx;
    for (const { handler, pluginName } of chain) {
      try {
        result = await handler(result);
      } catch (err) {
        console.error(`Plugin "${pluginName}" hook "${hookName}" failed:`, err);
        // Continue chain — single plugin failure doesn't break others
      }
    }
    return result;
  }

  /** Get list of registered plugin names */
  getPlugins(): string[] {
    return Array.from(this.plugins.keys());
  }

  /** Check if any plugins are registered */
  hasPlugins(): boolean {
    return this.plugins.size > 0;
  }

  /** Clear all plugins (useful for testing) */
  clear(): void {
    this.plugins.clear();
    this.hookChains.clear();
  }

  private rebuildChains(): void {
    this.hookChains.clear();
    for (const [name, plugin] of this.plugins) {
      for (const [hookName, handler] of plugin.hooks) {
        if (!this.hookChains.has(hookName)) this.hookChains.set(hookName, []);
        this.hookChains.get(hookName)!.push({ pluginName: name, handler });
      }
    }
  }
}

/** Singleton plugin registry instance */
export const pluginRegistry = new PluginRegistry();
