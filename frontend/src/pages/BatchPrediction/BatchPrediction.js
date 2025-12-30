import React, { useState } from 'react';
import { predictBatch, downloadBatchResults } from '../../services/api';
import { downloadBlob, getConfidenceColor, formatConfidence } from '../../utils/helpers';
import { BATCH_PREVIEW_LIMIT } from '../../constants/config';
import './BatchPrediction.css';

const BatchPrediction = ({ onAddHistory }) => {
  const [csvFile, setCsvFile] = useState(null);
  const [batchResults, setBatchResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setCsvFile(file);
    setBatchResults(null);
    setError('');
  };

  const handlePreview = async () => {
    if (!csvFile) {
      setError('Vui lòng chọn file CSV');
      return;
    }

    setLoading(true);
    setError('');
    setBatchResults(null);

    try {
      const results = await predictBatch(csvFile);
      setBatchResults(results);
      onAddHistory({
        type: 'batch',
        fileName: csvFile.name,
        totalSamples: results.total_samples,
        result: results.predictions,
      });
    } catch (err) {
      setError(err.response?.data?.error || 'Lỗi khi xử lý file CSV');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!csvFile) {
      setError('Vui lòng chọn file CSV');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const blob = await downloadBatchResults(csvFile);
      downloadBlob(blob, 'predictions.csv');
    } catch (err) {
      setError('Lỗi khi tải file kết quả');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="tab-content fade-in">
      <div className="section-header">
        <h2>📊 Dự đoán hàng loạt từ file CSV</h2>
        <p>Upload file CSV để xử lý nhiều câu cùng lúc</p>
      </div>

      <div className="input-section">
        <label className="input-label">
          <span className="label-text">Chọn file CSV:</span>
          <span className="label-hint">
            File phải có cột <code>sentence</code> (có thể có cột <code>id</code>)
          </span>
        </label>
        <div className="file-upload-wrapper">
          <input
            type="file"
            accept=".csv"
            onChange={handleFileChange}
            className="file-input-hidden"
            id="csv-upload"
            disabled={loading}
          />
          <label htmlFor="csv-upload" className="file-label">
            <span className="file-icon">📁</span>
            <span className="file-text">
              {csvFile ? csvFile.name : 'Chọn file CSV...'}
            </span>
          </label>
        </div>

        {error && <div className="error-message">{error}</div>}

        <div className="button-group">
          <button
            className="btn btn-primary"
            onClick={handlePreview}
            disabled={loading || !csvFile}
          >
            {loading ? (
              <>
                <span className="spinner"></span>
                Đang xử lý...
              </>
            ) : (
              <>
                <span className="btn-icon">🔍</span>
                Xem kết quả
              </>
            )}
          </button>
          <button
            className="btn btn-success"
            onClick={handleDownload}
            disabled={loading || !csvFile}
          >
            {loading ? (
              <>
                <span className="spinner"></span>
                Đang tải...
              </>
            ) : (
              <>
                <span className="btn-icon">💾</span>
                Tải file kết quả
              </>
            )}
          </button>
        </div>
      </div>

      {batchResults && (
        <div className="result-section slide-up">
          <h3 className="result-title">
            ✨ Kết quả ({batchResults.total_samples} mẫu)
          </h3>
          <div className="table-wrapper">
            <table className="results-table">
              <thead>
                <tr>
                  {batchResults.predictions[0]?.id !== undefined && <th>ID</th>}
                  <th>Câu</th>
                  <th>Nhãn dự đoán</th>
                  <th>Độ tin cậy</th>
                </tr>
              </thead>
              <tbody>
                {batchResults.predictions.slice(0, BATCH_PREVIEW_LIMIT).map((pred, idx) => (
                  <tr key={idx}>
                    {pred.id !== undefined && <td className="cell-id">{pred.id}</td>}
                    <td className="cell-sentence">{pred.sentence}</td>
                    <td className="cell-label">
                      <span className="label-badge-small">
                        {pred.predicted_label}
                      </span>
                    </td>
                    <td
                      className="cell-confidence"
                      style={{ color: getConfidenceColor(pred.confidence) }}
                    >
                      <strong>{formatConfidence(pred.confidence)}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {batchResults.predictions.length > BATCH_PREVIEW_LIMIT && (
              <p className="table-footer-note">
                Hiển thị {BATCH_PREVIEW_LIMIT}/{batchResults.predictions.length} kết quả đầu tiên.
                Tải file CSV để xem đầy đủ.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default BatchPrediction;
