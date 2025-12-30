import React, { useState, useEffect } from 'react';
import { predictSingle } from '../../services/api';
import { validateSentence } from '../../utils/helpers';
import PredictionResult from '../../components/PredictionResult';
import './SinglePrediction.css';

const SinglePrediction = ({ onAddHistory }) => {
  const [sentence, setSentence] = useState('');
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Listen for example usage events
  useEffect(() => {
    const handleUseExample = (event) => {
      setSentence(event.detail);
      setPrediction(null);
      setError('');
    };

    window.addEventListener('use-example', handleUseExample);
    return () => window.removeEventListener('use-example', handleUseExample);
  }, []);

  const handlePredict = async () => {
    if (!sentence.trim()) {
      setError('Vui lòng nhập câu để phân loại');
      return;
    }

    if (!validateSentence(sentence)) {
      setError('Câu phải chứa các thẻ entity: <e1>...</e1> và <e2>...</e2>');
      return;
    }

    setLoading(true);
    setError('');
    setPrediction(null);

    try {
      const result = await predictSingle(sentence);
      setPrediction(result);
      onAddHistory({
        type: 'single',
        sentence: sentence,
        result: result,
      });
    } catch (err) {
      setError(err.response?.data?.error || 'Lỗi khi dự đoán');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      handlePredict();
    }
  };

  return (
    <div className="tab-content fade-in">
      <div className="section-header">
        <h2>🎯 Dự đoán quan hệ cho một câu</h2>
        <p>Nhập câu với thẻ entity để phân loại quan hệ</p>
      </div>

      <div className="input-section">
        <label className="input-label">
          <span className="label-text">Câu cần phân loại:</span>
          <span className="label-hint">
            Sử dụng <code>&lt;e1&gt;...&lt;/e1&gt;</code> và <code>&lt;e2&gt;...&lt;/e2&gt;</code>
          </span>
        </label>
        <textarea
          value={sentence}
          onChange={(e) => setSentence(e.target.value)}
          onKeyDown={handleKeyPress}
          placeholder='Ví dụ: The <e1>virus</e1> causes <e2>disease</e2>.'
          rows={4}
          className="textarea-input"
          disabled={loading}
        />
        {error && <div className="error-message">{error}</div>}
        <button
          className="btn btn-primary btn-large"
          onClick={handlePredict}
          disabled={loading || !sentence.trim()}
        >
          {loading ? (
            <>
              <span className="spinner"></span>
              Đang xử lý...
            </>
          ) : (
            <>
              <span className="btn-icon">🚀</span>
              Dự đoán ngay
            </>
          )}
        </button>
        <p className="hint-text">💡 Nhấn Ctrl+Enter để dự đoán nhanh</p>
      </div>

      <PredictionResult prediction={prediction} />
    </div>
  );
};

export default SinglePrediction;
