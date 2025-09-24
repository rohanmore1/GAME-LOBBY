import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import AuthenticationErrorPage from './AuthenticationErrorPage';

interface ProtectedRouteProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  fallback = <AuthenticationErrorPage 
    onRetry={() => window.location.reload()}
    onExit={() => window.location.href = '/'}
  />
}) => {
  const { isAuthenticated, loading, error } = useAuth();

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        backgroundColor: '#1a1a1a',
        color: 'white',
        fontSize: '18px'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '40px',
            height: '40px',
            border: '4px solid #373861',
            borderTop: '4px solid #00ff88',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 20px'
          }}></div>
          Authenticating...
        </div>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (error) {
    return (
      <AuthenticationErrorPage 
        onRetry={() => window.location.reload()}
        onExit={() => window.location.href = '/'}
      />
    );
  }

  // For game pages, allow access even without authentication
  const currentPath = window.location.pathname;
  const isGamePage = currentPath.includes('/aviator3d') || 
                    currentPath.includes('/helix') || 
                    currentPath.includes('/blastoff') ||
                    currentPath.includes('/aviator') ||
                    currentPath.includes('/lobby') ||
                    currentPath.endsWith('/04') ||
                    /\/[^\/]+\/[^\/]+\/04$/.test(currentPath);

  if (!isAuthenticated && !isGamePage) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
