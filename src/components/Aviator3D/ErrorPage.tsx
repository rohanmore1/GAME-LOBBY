import React from 'react';
import './ErrorPage.css';
import './global.css';
import './fonts.css';

interface ErrorPageProps {
  onExit: () => void;
  onPlayHere?: () => void;
  onRetry: () => void;
}

const ErrorPage: React.FC<ErrorPageProps> = ({ onExit, onPlayHere, onRetry }) => {
  return (
    <div className="connection-lost-overlay">
      <div className="connection-lost-modal">
        <div className="connection-lost-content">
          <div>
            <h1 className="connection-lost-title">Connection Lost!</h1>
            <p className="connection-lost-subtitle">The game's connection dropped.</p>
          </div>
          
          <h2 className="connection-lost-possibilities-title">Two possibilities</h2>
          
          <div className="connection-lost-possibilities">
            <div className="possibility-item">
              <div className="possibility-header">
                <h3>You're in Two Places</h3>
              </div>
              <div className="possibility-description">
                <p>Seems you're logged in elsewhere too.</p>
              </div>
            </div>
            
            <div className="possibility-item">
              <div className="possibility-header">
                <h3>Tech Glitch</h3>
              </div>
              <div className="possibility-description">
                <p>Our end hiccuped. Check your network, retry soon. Thanks for waiting!</p>
              </div>
            </div>
          </div>
          
          <div className="connection-lost-actions">
            {onExit && (
              <button className="exit-button" onClick={onExit}>
                Exit
              </button>
            )}
            {onRetry && (
              <button className="play-here-button" onClick={onRetry}>
                🔄 Retry
              </button>
            )}
            {onPlayHere && !onRetry && (
              <button className="play-here-button" onClick={onPlayHere}>
                Play Here
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ErrorPage;
