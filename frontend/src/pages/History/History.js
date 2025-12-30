import React from 'react';
import { formatDate, getConfidenceColor, formatConfidence } from '../../utils/helpers';
import './History.css';

const History = ({ history, onClear, onRerun }) => {
  return (
    <div className="tab-content fade-in">
      <div className="section-header">
        <div className="section-header-row">
          <div>
            <h2>📜 Lịch sử dự đoán</h2>
            <p>Xem lại các dự đoán đã thực hiện</p>
          </div>
          {history.length > 0 && (
            <button className="btn btn-danger" onClick={onClear}>
              <span className="btn-icon">🗑️</span>
              Xóa lịch sử
            </button>
          )}
        </div>
      </div>

      {history.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <h3>Chưa có lịch sử</h3>
          <p>Thực hiện dự đoán để xem lịch sử tại đây</p>
        </div>
      ) : (
        <div className="history-list">
          {history.map((item) => (
            <div key={item.id} className="history-item">
              <div className="history-header">
                <span className={`history-type type-${item.type}`}>
                  {item.type === 'single' ? '📝 Đơn' : '📊 Batch'}
                </span>
                <span className="history-time">{formatDate(item.timestamp)}</span>
              </div>
              <div className="history-content">
                {item.type === 'single' ? (
                  <>
                    <p className="history-sentence">{item.sentence}</p>
                    <div className="history-result">
                      <span className="label-badge-small">
                        {item.result.predicted_label}
                      </span>
                      <span
                        className="history-confidence"
                        style={{ color: getConfidenceColor(item.result.confidence) }}
                      >
                        {formatConfidence(item.result.confidence)}
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="history-batch-info">
                    <p>📁 {item.fileName}</p>
                    <p>📊 {item.totalSamples} mẫu</p>
                  </div>
                )}
              </div>
              {item.type === 'single' && (
                <button
                  className="btn btn-small btn-ghost"
                  onClick={() => onRerun(item)}
                >
                  Chạy lại →
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default History;
