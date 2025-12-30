// API Configuration
export const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

// App Configuration
export const APP_NAME = 'Relation Classification Tool';
export const MODEL_NAME = 'BERT-L4-H256-A4';
export const MODEL_FULL_NAME = 'google/bert_uncased_L-4_H-256_A-4';

// Storage Keys
export const STORAGE_KEYS = {
  PREDICTION_HISTORY: 'prediction_history',
};

// UI Configuration
export const MAX_HISTORY_ITEMS = 100;
export const API_STATUS_REFRESH_INTERVAL = 10000; // 10 seconds
export const BATCH_PREVIEW_LIMIT = 10;

// Confidence Thresholds
export const CONFIDENCE_THRESHOLDS = {
  HIGH: 0.8,
  MEDIUM: 0.6,
  LOW: 0,
};

// Colors
export const CONFIDENCE_COLORS = {
  HIGH: '#10b981',
  MEDIUM: '#f59e0b',
  LOW: '#ef4444',
};
