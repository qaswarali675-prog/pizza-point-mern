import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { Admin } from '../models/Admin.js';
import { unauthorized, forbidden } from '../utils/errors.js';

const COOKIE_NAME = 'admin_token';

const expiresInToMs = (value) => {
  if (typeof value === 'number') return value * 1000;
  const match = String(value).match(/^(\d+)\s*([smhd])?$/i);
  if (!match) return 8 * 60 * 60 * 1000;
  const amount = parseInt(match[1], 10);
  const unit = (match[2] || 's').toLowerCase();
  const multipliers = { s: 1000, m: 60 * 1000, h: 60 * 60 * 1000, d: 24 * 60 * 60 * 1000 };
  return amount * multipliers[unit];
};

const cookieOptions = () => ({
  httpOnly: true,
  secure: env.isProduction || env.cookieSameSite === 'none',
  sameSite: env.cookieSameSite,
  path: '/',
});

export const generateToken = (adminId) => {
  return jwt.sign({ id: adminId }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
};

export const setAuthCookie = (res, token) => {
  res.cookie(COOKIE_NAME, token, {
    ...cookieOptions(),
    maxAge: expiresInToMs(env.jwtExpiresIn),
  });
};

export const clearAuthCookie = (res) => {
  res.clearCookie(COOKIE_NAME, cookieOptions());
};

const extractToken = (req) => {
  // Prefer HttpOnly cookie, fall back to Authorization header
  if (req.cookies && req.cookies[COOKIE_NAME]) {
    return req.cookies[COOKIE_NAME];
  }
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7);
  }
  return null;
};

// Protect admin routes - requires valid JWT
export const protectAdmin = async (req, res, next) => {
  try {
    const token = extractToken(req);
    if (!token) {
      return next(unauthorized('Authentication required'));
    }

    let decoded;
    try {
      decoded = jwt.verify(token, env.jwtSecret);
    } catch (err) {
      return next(unauthorized('Invalid or expired token'));
    }

    const admin = await Admin.findById(decoded.id).select('-passwordHash');
    if (!admin) {
      return next(unauthorized('Admin account not found'));
    }
    if (admin.status !== 'active') {
      return next(forbidden('Account is inactive'));
    }

    req.admin = admin;
    next();
  } catch (error) {
    next(error);
  }
};

// Require specific role
export const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.admin || !roles.includes(req.admin.role)) {
      return next(forbidden('Insufficient permissions'));
    }
    next();
  };
};
