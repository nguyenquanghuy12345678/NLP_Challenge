import React from 'react';
import { getConfidenceColor, formatConfidence } from '../../utils/helpers';
import './PredictionResult.css';

const PredictionResult = ({ prediction }) => {
  if (!prediction) return null;

  return (
    <div className="result-section slide-up">
      <h3 className="result-title">✨ Kết quả dự đoán</h3>
      <div className="prediction-card">
        <div className="prediction-main">
          <div className="prediction-label-wrapper">
            <span className="label-badge label-badge-large">
              {prediction.predicted_label}
            </span>
          </div>
          <div className="confidence-section">
            <div className="confidence-bar-container">
              <div
                className="confidence-bar-fill"
                style={{
                  width: `${prediction.confidence * 100}%`,
                  backgroundColor: getConfidenceColor(prediction.confidence),
                }}
              >
                <span className="confidence-text-overlay">
                  {formatConfidence(prediction.confidence)}
                </span>
              </div>
            </div>
            <p className="confidence-label">
              Độ tin cậy: <strong>{formatConfidence(prediction.confidence)}</strong>
            </p>
          </div>
        </div>

        {prediction.top3_predictions && prediction.top3_predictions.length > 1 && (
          <div className="top3-section">
            <h4 className="top3-title">🏆 Top 3 dự đoán:</h4>
            <div className="top3-list">
              {prediction.top3_predictions.map((pred, idx) => (
                <div key={idx} className="top3-item">
                  <span className={`rank-badge rank-${idx + 1}`}>#{idx + 1}</span>
                  <span className="top3-label">{pred.label}</span>
                  <span
                    className="top3-confidence"
                    style={{ color: getConfidenceColor(pred.confidence) }}
                  >
                    {formatConfidence(pred.confidence)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PredictionResult;
