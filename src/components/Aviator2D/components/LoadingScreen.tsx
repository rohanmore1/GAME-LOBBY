import React from 'react';
import './LoadingScreen.css';

interface LoadingScreenProps {
  message?: string;
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({ message = "Connecting..." }) => {
  return (
    <div className="loading-screen">
      <div className="loading-content">
        <div className="loading-text">{message}</div>
      </div>
    </div>
  );
};

export default LoadingScreen;
