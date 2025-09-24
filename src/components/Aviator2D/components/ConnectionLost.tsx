import React from 'react';
import './ConnectionLost.css';

interface ConnectionLostProps {
  onExit: () => void;
  onPlayHere: () => void;
}

const ConnectionLost: React.FC<ConnectionLostProps> = ({ onExit, onPlayHere }) => {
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
          <button className="exit-button">
            Exit
          </button>
          <button className="play-here-button" >
            Play Here
          </button>
        </div>
      </div>
    </div>
  </div>
  );
};

export default ConnectionLost; 