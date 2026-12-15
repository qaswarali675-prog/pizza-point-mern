import app from '../src/app.js';
import { ensureDB } from '../src/config/database.js';

// Vercel serverless catch-all for /api/* routes.
// The Express app is mounted at the original request path (/api/v1/...),
// which Vercel preserves in req.url.

export const maxDuration = 60;

export default async (req, res) => {
  await ensureDB();
  return app(req, res);
};
