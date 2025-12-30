import React from 'react';
import './Examples.css';

const Examples = ({ examples, onUseExample }) => {
  return (
    <div className="tab-content fade-in">
      <div className="section-header">
        <h2>💡 Ví dụ mẫu</h2>
        <p>Click "Thử ngay" để test với các câu ví dụ</p>
      </div>

      {examples.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">💡</div>
          <h3>Chưa có ví dụ</h3>
          <p>Không thể tải danh sách ví dụ</p>
        </div>
      ) : (
        <div className="examples-grid">
          {examples.map((example, idx) => (
            <div key={idx} className="example-card">
              <div className="example-number">{idx + 1}</div>
              <p className="example-sentence">{example.sentence}</p>
              <div className="example-footer">
                <span className="example-expected">
                  <strong>Mong đợi:</strong> {example.expected}
                </span>
                <button
                  className="btn btn-small btn-secondary"
                  onClick={() => onUseExample(example.sentence)}
                >
                  Thử ngay →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Examples;
