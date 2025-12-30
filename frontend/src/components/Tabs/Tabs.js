import React from 'react';
import { TAB_CONFIG } from '../../constants/tabConfig';
import './Tabs.css';

const Tabs = ({ activeTab, onTabChange, historyCount = 0, labelCount = 0 }) => {
  return (
    <div className="tabs">
      {TAB_CONFIG.map((tab) => {
        const showBadge = 
          (tab.id === 'history' && historyCount > 0) || 
          (tab.id === 'labels' && labelCount > 0);
        
        const badgeValue = tab.id === 'history' ? historyCount : labelCount;

        return (
          <button
            key={tab.id}
            className={`tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => onTabChange(tab.id)}
          >
            <span className="tab-icon">{tab.icon}</span>
            <span className="tab-label">{tab.label}</span>
            {showBadge && <span className="tab-badge">{badgeValue}</span>}
          </button>
        );
      })}
    </div>
  );
};

export default Tabs;
