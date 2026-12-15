import dotenv from 'dotenv';

dotenv.config();

const required = ['MONGODB_URI', 'JWT_SECRET'];
const missing = required.filter((key) => !process.env[key]);

if (missing.length > 0) {
  console.error(`Missing required environment variables: ${missing.join(', ')}`);
  console.error('Copy .env.example to .env and fill in the values.');
  process.exit(1);
}

// Reject insecure JWT secrets in production
if (process.env.NODE_ENV === 'production') {
  const secret = process.env.JWT_SECRET;
  if (secret.length < 32 || secret.includes('change_this') || secret.includes('dev_only')) {
    console.error('JWT_SECRET is insecure for production. Set a strong random secret (min 32 chars).');
    process.exit(1);
  }
}

const parseOrigins = (value) =>
  String(value || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

const clientOrigins = [
  ...parseOrigins(process.env.CLIENT_URLS || process.env.CLIENT_ORIGINS),
  ...parseOrigins(process.env.CLIENT_URL),
];

const cookieSameSite = (process.env.COOKIE_SAMESITE || 'lax').toLowerCase();
if (!['lax', 'strict', 'none'].includes(cookieSameSite)) {
  console.error('COOKIE_SAMESITE must be one of: lax, strict, none');
  process.exit(1);
}
if (cookieSameSite === 'none' && process.env.NODE_ENV !== 'production') {
  console.warn('COOKIE_SAMESITE=none is intended for production cross-site deployments.');
}

export const env = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  mongoUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  clientOrigins: [...new Set(clientOrigins.length ? clientOrigins : ['http://localhost:5173'])],
  cookieSameSite,
  trustProxy: process.env.TRUST_PROXY ? parseInt(process.env.TRUST_PROXY, 10) : (process.env.NODE_ENV === 'production' ? 1 : false),
};
