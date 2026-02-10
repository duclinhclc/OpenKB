import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';

export default defineConfig({
  integrations: [preact()],
  output: 'static',
  server: { port: 4100 },
  vite: {
    server: {
      proxy: {
        '/api': {
          target: 'http://localhost:4101',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, '')
        }
      }
    }
  }
});
