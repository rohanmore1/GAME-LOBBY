import React from 'react';
import './AuthenticationErrorPage.css';

interface AuthenticationErrorPageProps {
  onRetry?: () => void;
  onExit?: () => void;
}

const AuthenticationErrorPage: React.FC<AuthenticationErrorPageProps> = ({ 
  onRetry, 
  onExit 
}) => {
  return (
    <div className="connection-lost-overlay">
      <div className="connection-lost-modal">
        <div className="connection-lost-content">
          <div>
            <h1 className="connection-lost-title">Authentication Required!</h1>
            <p className="connection-lost-subtitle">Valid credentials are needed to access this page.</p>
          </div>
          
          <h2 className="connection-lost-possibilities-title">Two possibilities</h2>
          
          <div className="connection-lost-possibilities">
            <div className="possibility-item">
              <div className="possibility-header">
                <h3>Missing Credentials</h3>
              </div>
              <div className="possibility-description">
                <p>Token and Provider ID are required in the URL.</p>
              </div>
            </div>
            
            <div className="possibility-item">
              <div className="possibility-header">
                <h3>Invalid Credentials</h3>
              </div>
              <div className="possibility-description">
                <p>Please check your token and provider ID. Contact support if the issue persists.</p>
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
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthenticationErrorPage;
