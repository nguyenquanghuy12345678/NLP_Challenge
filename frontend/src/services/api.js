import axios from 'axios';
import { API_URL } from '../constants/config';

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Check API status
 * @returns {Promise<boolean>} - Whether API is available
 */
export const checkApiStatus = async () => {
  try {
    await apiClient.get('/', { timeout: 3000 });
    return true;
  } catch (error) {
    return false;
  }
};

/**
 * Get example sentences
 * @returns {Promise<Array>} - Array of example sentences
 */
export const getExamples = async () => {
  const response = await apiClient.get('/api/examples');
  return response.data.examples;
};

/**
 * Get available labels
 * @returns {Promise<Array>} - Array of labels
 */
export const getLabels = async () => {
  const response = await apiClient.get('/api/labels');
  return response.data.labels;
};

/**
 * Predict relation for single sentence
 * @param {string} sentence - Sentence with entity tags
 * @returns {Promise<Object>} - Prediction result
 */
export const predictSingle = async (sentence) => {
  const response = await apiClient.post('/api/predict', { sentence });
  return response.data.prediction;
};

/**
 * Predict relations for batch of sentences
 * @param {File} file - CSV file with sentences
 * @returns {Promise<Object>} - Batch prediction results
 */
export const predictBatch = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await apiClient.post('/api/predict-batch', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  
  return response.data;
};

/**
 * Download batch prediction results as CSV
 * @param {File} file - CSV file with sentences
 * @returns {Promise<Blob>} - CSV file blob
 */
export const downloadBatchResults = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await apiClient.post('/api/predict-batch-download', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    responseType: 'blob',
  });
  
  return response.data;
};

export default apiClient;
