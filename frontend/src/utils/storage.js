import { STORAGE_KEYS, MAX_HISTORY_ITEMS } from '../constants/config';

/**
 * Load prediction history from localStorage
 * @returns {Array} - Array of history items
 */
export const loadHistory = () => {
  const saved = localStorage.getItem(STORAGE_KEYS.PREDICTION_HISTORY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      console.error('Failed to parse history:', e);
      localStorage.removeItem(STORAGE_KEYS.PREDICTION_HISTORY);
      return [];
    }
  }
  return [];
};

/**
 * Save prediction history to localStorage
 * @param {Array} history - History items to save
 */
export const saveHistory = (history) => {
  try {
    localStorage.setItem(STORAGE_KEYS.PREDICTION_HISTORY, JSON.stringify(history));
  } catch (e) {
    console.error('Failed to save history:', e);
  }
};

/**
 * Add item to history
 * @param {Array} currentHistory - Current history array
 * @param {Object} item - Item to add
 * @returns {Array} - Updated history array
 */
export const addToHistory = (currentHistory, item) => {
  const newHistory = [
    {
      ...item,
      timestamp: new Date().toISOString(),
      id: Date.now(),
    },
    ...currentHistory,
  ].slice(0, MAX_HISTORY_ITEMS);
  
  saveHistory(newHistory);
  return newHistory;
};

/**
 * Clear all history
 */
export const clearHistory = () => {
  localStorage.removeItem(STORAGE_KEYS.PREDICTION_HISTORY);
};
