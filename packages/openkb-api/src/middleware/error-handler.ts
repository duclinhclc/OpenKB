import type { Context } from 'hono';
import { HTTPException } from 'hono/http-exception';

export async function errorHandler(err: Error, c: Context) {
  // Log full details server-side only
  console.error('Internal error:', err.stack || err.message);

  if (err instanceof HTTPException) {
    return c.json(
      {
        error: err.message,
        status: err.status,
      },
      err.status as any
    );
  }

  // Never expose internal error details to client
  return c.json(
    {
      error: 'Internal server error',
      status: 500,
    },
    500
  );
}
