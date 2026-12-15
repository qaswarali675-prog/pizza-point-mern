import { env } from '../config/env.js';

export const sendSuccess = (res, data = null, message = 'Request completed successfully', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

export const sendError = (res, message = 'Something went wrong', statusCode = 500, errors = null, code = null) => {
  const body = {
    success: false,
    message,
  };
  if (errors) body.errors = errors;
  if (code) body.code = code;
  return res.status(statusCode).json(body);
};

// Safe error handler - never leak stack traces in production
export const handleError = (res, error) => {
  if (error.isOperational) {
    const body = {
      success: false,
      message: error.message,
      code: error.code || undefined,
    };
    if (Array.isArray(error.details)) {
      body.errors = error.details;
    } else if (error.details && typeof error.details === 'object') {
      body.data = error.details;
    }
    return res.status(error.statusCode).json(body);
  }

  // Log full error server-side
  console.error('Unhandled error:', error);

  const message = env.isProduction
    ? 'Internal server error'
    : error.message;

  return sendError(res, message, 500);
};
