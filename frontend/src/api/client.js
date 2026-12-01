
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Keep CSRF token in memory.
// The frontend cannot read cookies belonging to another domain.
let csrfToken = '';

api.interceptors.response.use((response) => {
  if (
    response.config.url?.endsWith('/auth/csrf') &&
    response.data?.csrfToken
  ) {
    csrfToken = response.data.csrfToken;
  }

  return response;
});

api.interceptors.request.use(async (config) => {
  const method = (config.method || 'get').toLowerCase();

  if (!['get', 'head', 'options'].includes(method)) {
    if (!csrfToken) {
      const response = await api.get('/auth/csrf');
      csrfToken = response.data?.csrfToken || '';
    }

    if (csrfToken) {
      config.headers = config.headers || {};
      config.headers['X-CSRF-Token'] = csrfToken;
    }
  }

  return config;
});

export function getErrorMessage(
  error,
  fallback = 'Something went wrong. Please try again.'
) {
  return error?.response?.data?.message ||
    error?.message ||
    fallback;
}
