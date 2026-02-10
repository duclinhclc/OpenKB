import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  clean: true,
  external: ['better-sqlite3', '@openkb/core', '@hono/node-server'],
  dts: false,
})
