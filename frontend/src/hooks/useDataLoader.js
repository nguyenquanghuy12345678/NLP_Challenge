import { useState, useEffect } from 'react';
import { getExamples, getLabels } from '../services/api';

/**
 * Custom hook for loading data from API
 * @returns {Object} - Data state and loading status
 */
export const useDataLoader = () => {
  const [examples, setExamples] = useState([]);
  const [labels, setLabels] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [examplesData, labelsData] = await Promise.all([
          getExamples().catch(() => []),
          getLabels().catch(() => []),
        ]);
        
        setExamples(examplesData);
        setLabels(labelsData);
      } catch (error) {
        console.error('Failed to load data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  return {
    examples,
    labels,
    loading,
  };
};
