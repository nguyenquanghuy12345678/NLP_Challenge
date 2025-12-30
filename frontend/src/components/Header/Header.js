import React from 'react';
import { APP_NAME, MODEL_NAME } from '../../constants/config';
import './Header.css';

const Header = ({ apiStatus, onRefresh }) => {
  const getStatusInfo = () => {
    switch (apiStatus) {
      case 'connected':
        return { text: '✓ API Connected', class: 'connected' };
      case 'disconnected':
        return { text: '✗ API Disconnected', class: 'disconnected' };
      default:
        return { text: '⟳ Checking...', class: 'checking' };
    }
  };

  const statusInfo = getStatusInfo();

  return (
    <header className="header">
      <div className="header-content">
        <h1 className="header-title">
          <span className="title-icon">🔗</span>
          {APP_NAME}
        </h1>
        <p className="header-subtitle">
          Phân loại quan hệ ngữ nghĩa giữa các thực thể trong câu
        </p>
        <div className="api-status-bar">
          <div className="api-status">
            <span className={`status-dot status-${statusInfo.class}`}></span>
            <span className="status-text">{statusInfo.text}</span>
            <button
              className="refresh-btn"
              onClick={onRefresh}
              title="Refresh"
              aria-label="Refresh API status"
            >
              🔄
            </button>
          </div>
          <div className="model-info">
            🤖 {MODEL_NAME}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
