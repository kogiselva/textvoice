import axios from 'axios';

const API_BASE_URL =
  import.meta?.env?.VITE_API_BASE_URL || 'http://localhost:5000/api';

/**
 * Shared Axios instance for communicating with the Express REST API.
 */
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Extracts a clean, user-friendly error message from an Axios error.
 */
export function extractApiErrorMessage(error, fallback = 'Request failed.') {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.code === 'ECONNABORTED') {
    return 'Request timed out while contacting the backend server.';
  }
  if (error?.request && !error?.response) {
    return 'Cannot reach the backend server. Ensure Express is running.';
  }
  return error?.message || fallback;
}
