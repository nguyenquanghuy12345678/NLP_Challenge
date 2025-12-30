import React from 'react';
import { formatConfidence } from '../../utils/helpers';
import './Statistics.css';

const Statistics = ({ stats }) => {
  const hasData = stats.totalPredictions > 0;

  return (
    <div className="tab-content fade-in">
      <div className="section-header">
        <h2>📈 Thống kê sử dụng</h2>
        <p>Tổng quan về các dự đoán đã thực hiện</p>
      </div>

      {!hasData ? (
        <div className="empty-state">
          <div className="empty-icon">📊</div>
          <h3>Chưa có dữ liệu thống kê</h3>
          <p>Thực hiện dự đoán để xem thống kê</p>
        </div>
      ) : (
        <div className="stats-container">
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">📝</div>
              <div className="stat-content">
                <div className="stat-value">{stats.totalPredictions}</div>
                <div className="stat-label">Tổng dự đoán</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">🎯</div>
              <div className="stat-content">
                <div className="stat-value">{stats.singlePredictions}</div>
                <div className="stat-label">Dự đoán đơn</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">📊</div>
              <div className="stat-content">
                <div className="stat-value">{stats.batchPredictions}</div>
                <div className="stat-label">Batch</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">💯</div>
              <div className="stat-content">
                <div className="stat-value">
                  {formatConfidence(stats.avgConfidence, 1)}
                </div>
                <div className="stat-label">Độ tin cậy TB</div>
              </div>
            </div>
          </div>

          {Object.keys(stats.labelDistribution).length > 0 && (
            <div className="chart-section">
              <h3 className="chart-title">🏷️ Phân bố nhãn dự đoán</h3>
              <div className="chart-container">
                {Object.entries(stats.labelDistribution)
                  .sort((a, b) => b[1] - a[1])
                  .slice(0, 10)
                  .map(([label, count]) => {
                    const percentage = (count / stats.singlePredictions) * 100;
                    return (
                      <div key={label} className="chart-bar">
                        <div className="chart-label-text">{label}</div>
                        <div className="chart-bar-container">
                          <div
                            className="chart-bar-fill"
                            style={{ width: `${percentage}%` }}
                          >
                            <span className="chart-bar-value">{count}</span>
                          </div>
                          <span className="chart-percentage">
                            {percentage.toFixed(1)}%
                          </span>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Statistics;
