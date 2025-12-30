import React from 'react';
import './Labels.css';

const Labels = ({ labels }) => {
  return (
    <div className="tab-content fade-in">
      <div className="section-header">
        <h2>🏷️ Danh sách {labels.length} nhãn quan hệ</h2>
        <p>Các loại quan hệ ngữ nghĩa được hỗ trợ</p>
      </div>

      {labels.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🏷️</div>
          <h3>Chưa có nhãn</h3>
          <p>Không thể tải danh sách nhãn</p>
        </div>
      ) : (
        <div className="labels-grid">
          {labels.map((label, idx) => (
            <div key={idx} className="label-item">
              <span className="label-number">{idx + 1}</span>
              <span className="label-name">{label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Labels;
