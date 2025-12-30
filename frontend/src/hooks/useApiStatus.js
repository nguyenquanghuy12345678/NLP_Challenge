import { useState, useEffect } from 'react';
import { checkApiStatus } from '../services/api';
import { API_STATUS_REFRESH_INTERVAL } from '../constants/config';

/**
 * Custom hook for API status monitoring
 * @returns {Object} - API status state and methods
 */
export const useApiStatus = () => {
  const [status, setStatus] = useState('checking');

  const checkStatus = async () => {
    const isConnected = await checkApiStatus();
    setStatus(isConnected ? 'connected' : 'disconnected');
  };

  useEffect(() => {
    checkStatus();
    
    const interval = setInterval(checkStatus, API_STATUS_REFRESH_INTERVAL);
    return () => clearInterval(interval);
  }, []);

  return {
    status,
    checkStatus,
    isConnected: status === 'connected',
    isChecking: status === 'checking',
    isDisconnected: status === 'disconnected',
  };
};
