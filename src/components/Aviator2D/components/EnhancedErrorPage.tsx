import React from 'react';
import './EnhancedErrorPage.css';

interface EnhancedErrorPageProps {
  errorType: string | null;
  errorMessage: string | null;
  onRetry?: () => void;
  onExit?: () => void;
  onRefresh?: () => void;
  onContactSupport?: () => void;
  showRetry?: boolean;
  showExit?: boolean;
  showRefresh?: boolean;
  showContactSupport?: boolean;
}

const EnhancedErrorPage: React.FC<EnhancedErrorPageProps> = ({ 
  errorType, 
  errorMessage, 
  onRetry, 
  onExit, 
  onRefresh, 
  onContactSupport,
  showRetry = true,
  showExit = true,
  showRefresh = true,
  showContactSupport = false
 }) => {
  
  const getErrorIcon = (): string => {
    switch (errorType) {
      case 'token_error':
        return '🔑';
      case 'provider_error':
        return '🏢';
      case 'game_error':
        return '🎮';
      case 'network_error':
        return '🌐';
      case 'server_error':
        return '⚡';
      case 'url_error':
        return '🔗';
      default:
        return '❌';
    }
  };

  const getErrorTitle = (): string => {
    switch (errorType) {
      case 'token_error':
        return 'Authentication Error';
      case 'provider_error':
        return 'Provider Access Error';
      case 'game_error':
        return 'Game Access Error';
      case 'network_error':
        return 'Connection Error';
      case 'server_error':
        return 'Server Error';
      case 'url_error':
        return 'Invalid URL';
      default:
        return 'Error Occurred';
    }
  };

  const getErrorDescription = (): string => {
    switch (errorType) {
      case 'token_error':
        return 'Your authentication token is invalid or has expired.';
      case 'provider_error':
        return 'Access to this provider is denied or the provider ID is incorrect.';
      case 'game_error':
        return 'This game is not available or the game ID is not supported.';
      case 'network_error':
        return 'Unable to connect to the server. Please check your internet connection.';
      case 'server_error':
        return 'The server is experiencing issues. Please try again later.';
      case 'url_error':
        return 'The URL format is incorrect. Please check the link you are using.';
      default:
        return 'An unexpected error occurred. Please try again.';
    }
  };

  const getSuggestedActions = (): string[] => {
    switch (errorType) {
      case 'token_error':
        return [
          'Check if your token is correct',
          'Refresh the page to try again',
          'Contact support if the issue persists'
        ];
      case 'provider_error':
        return [
          'Verify your provider ID',
          'Check if you have access to this provider',
          'Contact your provider for assistance'
        ];
      case 'game_error':
        return [
          'Only game ID "04" is supported',
          'Check if the game is available',
          'Contact support for game access'
        ];
      case 'network_error':
        return [
          'Check your internet connection',
          'Try refreshing the page',
          'Check if the server is accessible'
        ];
      case 'server_error':
        return [
          'Wait a few minutes and try again',
          'Check server status',
          'Contact support if the issue persists'
        ];
      case 'url_error':
        return [
          'Use the correct URL format: /{token}/{providerId}/{gameId}',
          'Check all URL parameters',
          'Contact support for the correct link'
        ];
      default:
        return [
          'Try refreshing the page',
          'Check your connection',
          'Contact support if needed'
        ];
    }
  };

  return (
    <div className="enhanced-error-overlay">
      <div className="enhanced-error-modal">
        <div className="enhanced-error-content">
          {/* Error Icon and Title */}
          <div className="error-header">
            <div className="error-icon">
              {getErrorIcon()}
            </div>
            <h1 className="error-title">{getErrorTitle()}</h1>
            <p className="error-message">{errorMessage}</p>
          </div>
          
          {/* Error Description */}
          <div className="error-description">
            <p>{getErrorDescription()}</p>
          </div>
          
          {/* Suggested Actions */}
          <div className="suggested-actions">
            <h3>Suggested Actions:</h3>
            <ul>
              {getSuggestedActions().map((action, index) => (
                <li key={index}>{action}</li>
              ))}
            </ul>
          </div>
          
          {/* Action Buttons */}
          <div className="error-actions">
            {showRetry && onRetry && (
              <button className="retry-button" onClick={onRetry}>
                🔄 Retry
              </button>
            )}
            
            {showRefresh && onRefresh && (
              <button className="refresh-button" onClick={onRefresh}>
                🔄 Refresh Page
              </button>
            )}
            
            {showContactSupport && onContactSupport && (
              <button className="contact-support-button" onClick={onContactSupport}>
                📞 Contact Support
              </button>
            )}
            
            {showExit && onExit && (
              <button className="exit-button" onClick={onExit}>
                ❌ Exit
              </button>
            )}
          </div>
          
          {/* Error Details for Debugging */}
          <div className="error-details">
            <details>
              <summary>Error Details</summary>
              <div className="error-details-content">
                <p><strong>Error Type:</strong> {errorType}</p>
                <p><strong>Message:</strong> {errorMessage}</p>
                <p><strong>URL:</strong> {window.location.href}</p>
                <p><strong>Time:</strong> {new Date().toLocaleString()}</p>
              </div>
            </details>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnhancedErrorPage;
