/**
 * Axios client configured for the FastAPI AI microservice.
 */

const axios = require('axios');

const apiClient = axios.create({
  baseURL: process.env.FASTAPI_URL || 'http://localhost:8000',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor for error logging
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('[FastAPI Client Error]', {
      url: error.config?.url,
      status: error.response?.status,
      message: error.message,
    });
    return Promise.reject(error);
  }
);

module.exports = apiClient;
