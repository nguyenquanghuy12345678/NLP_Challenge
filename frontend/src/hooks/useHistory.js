import { useState, useEffect } from 'react';
import { loadHistory, addToHistory as addToHistoryUtil, clearHistory as clearHistoryUtil } from '../utils/storage';

/**
 * Custom hook for managing prediction history
 * @returns {Object} - History state and methods
 */
export const useHistory = () => {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const savedHistory = loadHistory();
    setHistory(savedHistory);
  }, []);

  const addToHistory = (item) => {
    const newHistory = addToHistoryUtil(history, item);
    setHistory(newHistory);
  };

  const clearHistory = () => {
    if (window.confirm('Xóa toàn bộ lịch sử?')) {
      clearHistoryUtil();
      setHistory([]);
    }
  };

  // Calculate statistics
  const stats = {
    totalPredictions: history.length,
    singlePredictions: history.filter(h => h.type === 'single').length,
    batchPredictions: history.filter(h => h.type === 'batch').length,
    avgConfidence: history
      .filter(h => h.type === 'single' && h.result?.confidence)
      .reduce((acc, h) => acc + h.result.confidence, 0) / 
      (history.filter(h => h.type === 'single' && h.result?.confidence).length || 1),
    labelDistribution: {},
  };

  // Calculate label distribution
  history.filter(h => h.type === 'single').forEach(h => {
    const label = h.result?.predicted_label;
    if (label) {
      stats.labelDistribution[label] = (stats.labelDistribution[label] || 0) + 1;
    }
  });

  return {
    history,
    addToHistory,
    clearHistory,
    stats,
  };
};
