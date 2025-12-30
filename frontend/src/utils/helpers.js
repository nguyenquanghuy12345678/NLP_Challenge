import { CONFIDENCE_THRESHOLDS, CONFIDENCE_COLORS } from '../constants/config';

/**
 * Get color based on confidence level
 * @param {number} confidence - Confidence value between 0 and 1
 * @returns {string} - Color hex code
 */
export const getConfidenceColor = (confidence) => {
  if (confidence >= CONFIDENCE_THRESHOLDS.HIGH) return CONFIDENCE_COLORS.HIGH;
  if (confidence >= CONFIDENCE_THRESHOLDS.MEDIUM) return CONFIDENCE_COLORS.MEDIUM;
  return CONFIDENCE_COLORS.LOW;
};

/**
 * Format ISO date string to localized date time
 * @param {string} isoString - ISO date string
 * @returns {string} - Formatted date string
 */
export const formatDate = (isoString) => {
  const date = new Date(isoString);
  return date.toLocaleString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
};

/**
 * Format confidence percentage
 * @param {number} confidence - Confidence value between 0 and 1
 * @param {number} decimals - Number of decimal places
 * @returns {string} - Formatted percentage string
 */
export const formatConfidence = (confidence, decimals = 2) => {
  return `${(confidence * 100).toFixed(decimals)}%`;
};

/**
 * Validate sentence format (must contain e1 and e2 tags)
 * @param {string} sentence - Sentence to validate
 * @returns {boolean} - Whether sentence is valid
 */
export const validateSentence = (sentence) => {
  return sentence.includes('<e1>') && sentence.includes('<e2>');
};

/**
 * Download blob as file
 * @param {Blob} blob - Blob to download
 * @param {string} filename - Filename for download
 */
export const downloadBlob = (blob, filename) => {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};
