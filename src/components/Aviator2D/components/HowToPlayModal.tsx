import React from 'react';
import './HowToPlayModal.css';

interface HowToPlayModalProps {
  open: boolean;
  onClose: () => void;
}

const HowToPlayModal: React.FC<HowToPlayModalProps> = ({ open, onClose }) => {
  if (!open) return null;
  return (
    <>
    
      <div className="font-sans-aviator modal-overlay" onClick={onClose} />
      <div className="font-sans-aviator howtoplay-modal">
        <div className="font-sans-aviator howtoplay-header">
          <span className='font-sans-aviator'>HOW TO PLAY?</span>
          <button className="font-sans-aviator modal-close-btn" onClick={onClose}>×</button>
        </div>
        <div className="font-sans-aviator howtoplay-video">
          <iframe
            width="100%"
            height="315"
            src="https://www.youtube.com/embed/1U7F6N5ewpI"
            title="Spribe Aviator - How to play?"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          ></iframe>
        </div>
        <div className="font-sans-aviator howtoplay-info">
          <div className="font-sans-aviator howtoplay-step">
            <div className="font-sans-aviator howtoplay-step-icon">01</div>
            <div className="font-sans-aviator howtoplay-step-text">Make a bet, or even two at same time and wait for the round to start.</div>
          </div>
          <div className="font-sans-aviator howtoplay-step">
            <div className="font-sans-aviator howtoplay-step-icon">02</div>
            <div className="font-sans-aviator howtoplay-step-text">Look after the lucky plane. Your win is bet multiplied by a coefficient of lucky plane.</div>
          </div>
          <div className="font-sans-aviator howtoplay-step">
            <div className="font-sans-aviator howtoplay-step-icon">03</div>
            <div className="font-sans-aviator howtoplay-step-text">Cash Out before plane flies away and money is yours!</div>
          </div>
          <div className="font-sans-aviator howtoplay-rules-link">detailed rules</div>
        </div>
      </div>
    </>
  );
};

export default HowToPlayModal; 