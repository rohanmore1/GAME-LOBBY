import React, { useState } from 'react';
import { useEnhancedAuth } from '../contexts/EnhancedAuthContext';
import EnhancedErrorPage from './EnhancedErrorPage';
import './AuthDemo.css';

const AuthDemo: React.FC = () => {
  const { 
    isAuthenticated, 
    isLoading, 
    error, 
    errorType, 
    userData,
    token,
    providerId,
    gameId,
    retryAuth, 
    logout,
    checkTokenValidity,
    enhancedApiService
  } = useEnhancedAuth();

  const [demoError, setDemoError] = useState<string | null>(null);
  const [demoErrorType, setDemoErrorType] = useState<string | null>(null);

  const showDemoError = (type: string, message: string) => {
    setDemoErrorType(type);
    setDemoError(message);
  };

  const clearDemoError = () => {
    setDemoError(null);
    setDemoErrorType(null);
  };

  const testTokenValidation = async () => {
    try {
      const isValid = await checkTokenValidity();
      alert(`Token validation result: ${isValid ? 'Valid' : 'Invalid'}`);
    } catch (error) {
      alert(`Token validation error: ${error}`);
    }
  };

  const testApiCall = async () => {
    try {
      const result = await enhancedApiService.getRecentCrashes();
      alert(`API call successful: ${JSON.stringify(result, null, 2)}`);
    } catch (error: any) {
      alert(`API call failed: ${error.message}`);
    }
  };

  if (demoError) {
    return (
      <EnhancedErrorPage
        errorType={demoErrorType}
        errorMessage={demoError}
        onRetry={clearDemoError}
        onExit={clearDemoError}
        onRefresh={clearDemoError}
        showRetry={true}
        showExit={true}
        showRefresh={true}
        showContactSupport={false}
      />
    );
  }

  if (isLoading) {
    return (
      <div className="auth-demo">
        <h2>🔐 Authentication Demo</h2>
        <div className="loading">Loading authentication...</div>
      </div>
    );
  }

  if (error && !isAuthenticated) {
    return (
      <EnhancedErrorPage
        errorType={errorType}
        errorMessage={error}
        onRetry={retryAuth}
        onExit={logout}
        onRefresh={() => window.location.reload()}
        showRetry={true}
        showExit={true}
        showRefresh={true}
        showContactSupport={false}
      />
    );
  }

  return (
    <div className="auth-demo">
      <h2>🔐 Enhanced Authentication System Demo</h2>
      
      <div className="auth-status">
        <h3>Authentication Status</h3>
        <div className="status-item">
          <strong>Status:</strong> 
          <span className={`status ${isAuthenticated ? 'success' : 'error'}`}>
            {isAuthenticated ? '✅ Authenticated' : '❌ Not Authenticated'}
          </span>
        </div>
        
        {isAuthenticated && (
          <>
            <div className="status-item">
              <strong>Token:</strong> 
              <span className="token">{token?.substring(0, 20)}...</span>
            </div>
            <div className="status-item">
              <strong>Provider ID:</strong> 
              <span className="provider">{providerId}</span>
            </div>
            <div className="status-item">
              <strong>Game ID:</strong> 
              <span className="game">{gameId}</span>
            </div>
            {userData && (
              <div className="status-item">
                <strong>User Data:</strong> 
                <pre className="user-data">{JSON.stringify(userData, null, 2)}</pre>
              </div>
            )}
          </>
        )}
      </div>

      <div className="demo-actions">
        <h3>Demo Actions</h3>
        
        <div className="action-buttons">
          <button 
            onClick={() => showDemoError('token_error', 'Demo: Invalid token error')}
            className="demo-btn token-error"
          >
            🔑 Show Token Error
          </button>
          
          <button 
            onClick={() => showDemoError('provider_error', 'Demo: Provider access denied')}
            className="demo-btn provider-error"
          >
            🏢 Show Provider Error
          </button>
          
          <button 
            onClick={() => showDemoError('game_error', 'Demo: Game not supported')}
            className="demo-btn game-error"
          >
            🎮 Show Game Error
          </button>
          
          <button 
            onClick={() => showDemoError('network_error', 'Demo: Network connection failed')}
            className="demo-btn network-error"
          >
            🌐 Show Network Error
          </button>
          
          <button 
            onClick={() => showDemoError('server_error', 'Demo: Server internal error')}
            className="demo-btn server-error"
          >
            ⚡ Show Server Error
          </button>
          
          <button 
            onClick={() => showDemoError('url_error', 'Demo: Invalid URL format')}
            className="demo-btn url-error"
          >
            🔗 Show URL Error
          </button>
        </div>

        {isAuthenticated && (
          <div className="auth-actions">
            <h4>Authentication Actions</h4>
            <button onClick={testTokenValidation} className="auth-btn">
              🔍 Test Token Validation
            </button>
            <button onClick={testApiCall} className="auth-btn">
              📡 Test API Call
            </button>
            <button onClick={logout} className="auth-btn logout">
              🚪 Logout
            </button>
          </div>
        )}
      </div>

      <div className="demo-info">
        <h3>How to Test</h3>
        <ol>
          <li>Use a URL with the format: <code>/{token}/{providerId}/01</code></li>
          <li>Click the demo error buttons to see different error types</li>
          <li>If authenticated, test token validation and API calls</li>
          <li>Check the browser console for detailed authentication logs</li>
        </ol>
        
        <h3>Example URL</h3>
        <code>https://yourdomain.com/abc123def456/player123/01</code>
        
        <h3>Features Demonstrated</h3>
        <ul>
          <li>✅ Complete casino login API integration</li>
          <li>✅ Bearer token authentication</li>
          <li>✅ Automatic token refresh</li>
          <li>✅ Comprehensive error handling</li>
          <li>✅ Beautiful error pages with Montserrat font</li>
          <li>✅ URL validation and parsing</li>
          <li>✅ Token management and storage</li>
        </ul>
      </div>
    </div>
  );
};

export default AuthDemo;
