import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import publicRoutes from './routes/publicRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { apiLimiter } from './middleware/rateLimit.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();

// Trust the first proxy hop in production (Render/Vercel-style hosting)
if (env.trustProxy !== false) {
  app.set('trust proxy', env.trustProxy);
}

// Security headers
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

// CORS - restricted to frontend origin(s)
const allowedOrigins = env.isProduction
  ? env.clientOrigins
  : [...new Set([...env.clientOrigins, 'http://localhost:5173', 'http://127.0.0.1:5173'])];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (e.g., curl, server-to-server)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error(`CORS: origin ${origin} not allowed`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Body parsing with size limits
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(cookieParser());

// Logging (skip in test)
if (env.nodeEnv !== 'test') {
  app.use(morgan(env.isProduction ? 'combined' : 'dev'));
}

// Rate limiting
app.use('/api/', apiLimiter);

// Routes
app.use('/api/v1', publicRoutes);
app.use('/api/v1/admin', adminRoutes);

// 404 and error handling
app.use(notFound);
app.use(errorHandler);

export default app;
