/**
 * api.js — Axios client for the Django REST backend.
 */
import axios from 'axios';

const BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://127.0.0.1:5000';

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 30000, // 30 s — model inference can be slow on first load
});

/**
 * Sends an image file to the prediction endpoint.
 *
 * @param {File} file - The image File object from the browser.
 * @param {function} onUploadProgress - Optional progress callback (ProgressEvent).
 * @returns {Promise<{class: string, confidence: number, confidence_pct: number}>}
 */
export async function predictImage(file, onUploadProgress) {
  const formData = new FormData();
  formData.append('image', file);

  const response = await apiClient.post('/api/predict/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress,
  });

  return response.data;
}

/**
 * Pings the health endpoint to verify backend + model are ready.
 * @returns {Promise<{status: string, model: string}>}
 */
export async function checkHealth() {
  const response = await apiClient.get('/api/health/');
  return response.data;
}

export default apiClient;
