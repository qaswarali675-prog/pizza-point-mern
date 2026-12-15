import app from './app.js';
import { connectDB, disconnectDB } from './config/database.js';
import { env } from './config/env.js';

const startServer = async () => {
  await connectDB();

  // Bind to all interfaces so the port is reachable behind hosting proxies (Render).
  const server = app.listen(env.port, '0.0.0.0', () => {
    console.log(`Pizza Point API running on http://localhost:${env.port}`);
    console.log(`Environment: ${env.nodeEnv}`);
    console.log(`API base: http://localhost:${env.port}/api/v1`);
  });

  // Graceful shutdown
  const shutdown = async (signal) => {
    console.log(`\n${signal} received. Shutting down gracefully...`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
    // Force exit after 10s
    setTimeout(() => {
      console.error('Forced shutdown after timeout');
      process.exit(1);
    }, 10000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  // Handle unhandled rejections
  process.on('unhandledRejection', (err) => {
    console.error('Unhandled rejection:', err);
    shutdown('unhandledRejection');
  });

  process.on('uncaughtException', (err) => {
    console.error('Uncaught exception:', err);
    shutdown('uncaughtException');
  });
};

startServer();
