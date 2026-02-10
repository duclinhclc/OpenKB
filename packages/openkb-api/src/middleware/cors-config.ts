import { cors } from 'hono/cors';

// Comma-separated allowed origins, defaults to localhost dev ports
const ALLOWED_ORIGINS = (process.env.OPENKB_CORS_ORIGINS || 'http://localhost:4100,http://localhost:4101')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

export const corsConfig = cors({
  origin: (origin) => {
    if (!origin) return ALLOWED_ORIGINS[0];
    return ALLOWED_ORIGINS.includes(origin) ? origin : '';
  },
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Accept', 'X-API-Key'],
  credentials: true,
  maxAge: 86400,
});
