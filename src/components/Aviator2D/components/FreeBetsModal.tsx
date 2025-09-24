import React from 'react';
import './FreeBetsModal.css';

interface FreeBetsModalProps {
  open: boolean;
  onClose: () => void;
}

const FreeBetsModal: React.FC<FreeBetsModalProps> = ({ open, onClose }) => {
  if (!open) return null;
  return (
    <>
      <div className="font-sans-aviator modal-overlay" data-testid="modal-overlay" onClick={onClose} />
      <div className="font-sans-aviator freebets-modal">
        <div className="font-sans-aviator modal-header">
          <span className='font-sans-aviator'>FREE BETS MANAGEMENT</span>
          <button className="font-sans-aviator modal-close-btn" onClick={onClose}>×</button>
        </div>
        <div className="font-sans-aviator modal-section">
          <label className="font-sans-aviator modal-radio-option">
            <input type="font-sans-aviator radio" checked readOnly />
            <span className="font-sans-aviator modal-radio-custom" />
            <span className="font-sans-aviator modal-radio-label">Play with cash</span>
          </label>
        </div>
        <div className="font-sans-aviator modal-section modal-section-archive">
          <span className="font-sans-aviator modal-section-title">ACTIVE FREE BETS</span>
          <button className="font-sans-aviator modal-archive-btn">Archive</button>
        </div>
        <div className="font-sans-aviator modal-empty-state">
          <svg width="80" height="56" viewBox="0 0 80 56" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="8" y="12" width="64" height="32" rx="6" stroke="#aaa" strokeWidth="3" fill="none" />
            <circle cx="24" cy="28" r="6" stroke="#aaa" strokeWidth="3" fill="none" />
            <path d="M32 28h24" stroke="#aaa" strokeWidth="3" strokeLinecap="round" />
            <path d="M56 24l6 4-6 4" stroke="#aaa" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M40 20l4 8-4 8" stroke="#aaa" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div className="font-sans-aviator modal-empty-text">No Active Free Bets. Yet!</div>
        </div>
      </div>
    </>
  );
};

export default FreeBetsModal; 