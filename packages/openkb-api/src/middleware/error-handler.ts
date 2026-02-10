import type { Context } from 'hono';
import { HTTPException } from 'hono/http-exception';

export async function errorHandler(err: Error, c: Context) {
  console.error('Error:', err);

  if (err instanceof HTTPException) {
    return c.json(
      {
        error: err.message,
        status: err.status,
      },
      err.status as any
    );
  }

  // Generic error
  return c.json(
    {
      error: err.message || 'Internal server error',
      status: 500,
    },
    500
  );
}
