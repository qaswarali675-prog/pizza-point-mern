// Reusable API client for Pizza Point backend.
// Uses VITE_API_BASE_URL from environment.

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

export class ApiError extends Error {
  constructor(message, status, errors = null, code = null, data = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
    this.code = code;
    this.data = data;
  }
}

const request = async (endpoint, options = {}) => {
  const url = `${BASE_URL}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    credentials: 'include', // send HttpOnly cookies for admin auth
    ...options,
  };

  let response;
  try {
    response = await fetch(url, config);
  } catch (err) {
    throw new ApiError(
      'Network error. Please check your connection and try again.',
      0,
      null,
      'NETWORK_ERROR'
    );
  }

  let body;
  try {
    body = await response.json();
  } catch {
    throw new ApiError('Invalid server response', response.status);
  }

  if (!response.ok || body.success === false) {
    throw new ApiError(
      body.message || 'Request failed',
      response.status,
      body.errors || null,
      body.code || null,
      body.data || null
    );
  }

  return body;
};

export const apiClient = {
  get: (endpoint, options = {}) => request(endpoint, { ...options, method: 'GET' }),
  post: (endpoint, data, options = {}) =>
    request(endpoint, { ...options, method: 'POST', body: JSON.stringify(data) }),
  patch: (endpoint, data, options = {}) =>
    request(endpoint, { ...options, method: 'PATCH', body: JSON.stringify(data) }),
  delete: (endpoint, options = {}) => request(endpoint, { ...options, method: 'DELETE' }),
};

export default apiClient;
