import crypto from 'crypto';

/**
 * Generate a unique order ID: PP-YYYYMMDD-XXXXXX
 * Uses crypto-random suffix (not just timestamp).
 */
export const generateOrderId = () => {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
  const random = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `PP-${dateStr}-${random}`;
};

/**
 * Recursively sort object keys for stable JSON serialization.
 */
const stableStringify = (value) => {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`;
  const keys = Object.keys(value).sort();
  const pairs = keys.map((k) => `${JSON.stringify(k)}:${stableStringify(value[k])}`);
  return `{${pairs.join(',')}}`;
};

/**
 * Hash an order request payload for idempotency comparison.
 */
export const hashOrderRequest = (payload) => {
  const normalized = stableStringify(payload);
  return crypto.createHash('sha256').update(normalized).digest('hex');
};
