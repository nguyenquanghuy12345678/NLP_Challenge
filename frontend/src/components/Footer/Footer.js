import React from 'react';
import { MODEL_FULL_NAME } from '../../constants/config';
import './Footer.css';

const Footer = ({ totalPredictions = 0, totalLabels = 0 }) => {
  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-info">
          <p className="footer-model">
            <span className="footer-icon">🤖</span>
            Powered by BERT ({MODEL_FULL_NAME})
          </p>
          <p className="footer-copyright">
            Made with <span className="heart">❤️</span> for NLP Challenge • © 2025
          </p>
        </div>
        <div className="footer-stats">
          <span className="footer-stat">
            <strong>{totalPredictions}</strong> predictions
          </span>
          <span className="footer-stat">
            <strong>{totalLabels}</strong> labels
          </span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
