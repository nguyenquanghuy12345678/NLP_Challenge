import React, { useState } from 'react';
import { TABS } from './constants/tabConfig';
import { useApiStatus } from './hooks/useApiStatus';
import { useHistory } from './hooks/useHistory';
import { useDataLoader } from './hooks/useDataLoader';

import Layout from './components/Layout';
import Header from './components/Header';
import Tabs from './components/Tabs';
import Alert from './components/Alert';
import Footer from './components/Footer';

import SinglePrediction from './pages/SinglePrediction';
import BatchPrediction from './pages/BatchPrediction';
import Examples from './pages/Examples';
import Labels from './pages/Labels';
import History from './pages/History';
import Statistics from './pages/Statistics';

import './styles/global.css';

function App() {
  const [activeTab, setActiveTab] = useState(TABS.SINGLE);
  const [error, setError] = useState('');

  // Custom hooks
  const { status: apiStatus, checkStatus } = useApiStatus();
  const { history, addToHistory, clearHistory, stats } = useHistory();
  const { examples, labels } = useDataLoader();

  // Handle example selection
  const handleUseExample = (sentence) => {
    setActiveTab(TABS.SINGLE);
    // We'll need to pass this to SinglePrediction component
    // For now, we'll use a simple approach
    window.dispatchEvent(new CustomEvent('use-example', { detail: sentence }));
  };

  // Handle history rerun
  const handleRerun = (historyItem) => {
    if (historyItem.type === 'single') {
      setActiveTab(TABS.SINGLE);
      window.dispatchEvent(new CustomEvent('use-example', { detail: historyItem.sentence }));
    }
  };

  return (
    <Layout>
      <Header apiStatus={apiStatus} onRefresh={checkStatus} />
      
      <Tabs
        activeTab={activeTab}
        onTabChange={setActiveTab}
        historyCount={history.length}
        labelCount={labels.length}
      />

      <Alert type="error" message={error} onClose={() => setError('')} />

      {activeTab === TABS.SINGLE && (
        <SinglePrediction onAddHistory={addToHistory} />
      )}

      {activeTab === TABS.BATCH && (
        <BatchPrediction onAddHistory={addToHistory} />
      )}

      {activeTab === TABS.EXAMPLES && (
        <Examples examples={examples} onUseExample={handleUseExample} />
      )}

      {activeTab === TABS.LABELS && (
        <Labels labels={labels} />
      )}

      {activeTab === TABS.HISTORY && (
        <History
          history={history}
          onClear={clearHistory}
          onRerun={handleRerun}
        />
      )}

      {activeTab === TABS.STATS && (
        <Statistics stats={stats} />
      )}

      <Footer totalPredictions={history.length} totalLabels={labels.length} />
    </Layout>
  );
}

export default App;
