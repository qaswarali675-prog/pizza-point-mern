import app from '../src/app.js';
import { ensureDB } from '../src/config/database.js';

// Vercel serverless catch-all for /api/* routes.
// The Express app is mounted at the original request path (/api/v1/...),
// which Vercel preserves in req.url.

export const maxDuration = 60;

export default async (req, res) => {
  const isHealthCheck = typeof req.url === 'string' && req.url.includes('/health');

  try {
    await ensureDB();
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    if (isHealthCheck) {
      // Let the health route respond with database: "disconnected".
      return app(req, res);
    }
    return res.status(503).json({
      success: false,
      message: 'Service temporarily unavailable',
    });
  }

  return app(req, res);
};
