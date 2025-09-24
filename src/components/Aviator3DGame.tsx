import React, { useState, useEffect, useRef, Suspense, lazy } from 'react';
import './Aviator3DGame.css';
import './Aviator3D/global.css';
import './Aviator3D/fonts.css';
import './Aviator3D/index.css';
import { useAuth } from '../contexts/AuthContext';

// Lazy load all Aviator3D components
const GameHistory = lazy(() => import('./Aviator3D/GameHistory.tsx'));
const HeaderComponent = lazy(() => import("./Aviator3D/Header.tsx"));
const GameArea = lazy(() => import("./Aviator3D/GameArea.tsx"));
const BettingDashboard = lazy(() => import("./Aviator3D/BettingDashboard.tsx"));
const GameInstructions = lazy(() => import("./Aviator3D/GameInstructions.tsx"));
const SplashScreen = lazy(() => import("./Aviator3D/SplashScreen.tsx"));
const ErrorPage = lazy(() => import("./Aviator3D/ErrorPage.tsx"));

// Error boundary component
interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          padding: '20px',
          backgroundColor: '#1a1a1a',
          color: 'white',
          minHeight: '100vh',
          fontFamily: 'Arial, sans-serif'
        }}>
          <h1>Something went wrong</h1>
          <p>Error: {this.state.error?.message}</p>
          <button
            onClick={() => window.location.reload()}
            style={{
              padding: '10px 20px',
              backgroundColor: '#4CAF50',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer'
            }}
          >
            Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

const Aviator3DGameComponent: React.FC = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [recentCrashes, setRecentCrashes] = useState<any[]>([]);
  const { loading } = useAuth();
  const splashTimeoutRef = useRef<number | null>(null);
  const headerRef = useRef<any>(null);

  useEffect(() => {
    // Show splash screen for 3 seconds
    splashTimeoutRef.current = setTimeout(() => {
      setShowSplash(false);
    }, 3000);

    return () => {
      if (splashTimeoutRef.current) {
        clearTimeout(splashTimeoutRef.current);
      }
    };
  }, []);

  const handleError = (message: string) => {
    setErrorMessage(message);
    setShowError(true);
  };

  const handleRetry = () => {
    setShowError(false);
    setErrorMessage('');
    window.location.reload();
  };

  // Custom popup function - Exact HeliX styling
  const showCustomPopup = (message: string, type: string) => {
    // Create popup element
    const popup = document.createElement('div');
    popup.className = `custom-popup ${type}`;
    popup.innerHTML = `
      <div class="popup-content">
        <div class="flex items-center">
          ${type === 'error' ? `
            <svg class="w-4 h-4 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
            </svg>
          ` : `
            <svg class="w-4 h-4 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
            </svg>
          `}
          <span class="font-semibold text-xs">${message}</span>
          <button class="popup-close ml-2 transition-colors flex-shrink-0 ${type === 'error' ? 'text-white hover:text-orange-200' : 'text-green-200'}" onclick="this.parentElement.parentElement.parentElement.remove()">
            <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" />
            </svg>
          </button>
        </div>
      </div>
    `;

    // Add styles - Exact HeliX positioning and styling
    popup.style.cssText = `
      position: fixed;
      top: 20px;
      left: 50%;
      transform: translateX(-50%);
      background: ${type === 'success' ? '#10B981' : type === 'error' ? '#F59E0B' : '#3B82F6'};
      color: white;
      padding: 8px 16px;
      border-radius: 8px;
      box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
      z-index: 50;
      max-width: 384px;
      margin: 0 16px;
      font-family: 'Montserrat', sans-serif;
      font-size: 12px;
      font-weight: 600;
      transition: all 0.3s ease;
    `;

    document.body.appendChild(popup);

    // Auto remove after 3 seconds like HeliX
    setTimeout(() => {
      if (popup.parentNode) {
        popup.parentNode.removeChild(popup);
      }
    }, 3000);
  };

  // Update recent crashes function
  const updateRecentCrashes = (crashes: any[]) => {
    setRecentCrashes(crashes);
  };

  // if (loading) {
  //   return (
  //     <div style={{
  //       display: 'flex',
  //       justifyContent: 'center',
  //       alignItems: 'center',
  //       height: '100vh',
  //       backgroundColor: '#1a1a1a',
  //       color: 'white',
  //       fontSize: '18px'
  //     }}>
  //       Loading Aviator3D Game...
  //     </div>
  //   );
  // }

  // if (showSplash) {
  //   return (
  //     <ErrorBoundary>
  //       <Suspense fallback={<div>Loading...</div>}>
  //         <SplashScreen onSplashComplete={() => setShowSplash(false)} />
  //       </Suspense>
  //     </ErrorBoundary>
  //   );
  // }

  // if (showError) {
  //   return (
  //     <ErrorBoundary>
  //       <Suspense fallback={<div>Loading...</div>}>
  //         <ErrorPage
  //           onRetry={handleRetry}
  //           onExit={() => window.history.back()}
  //         />
  //       </Suspense>
  //     </ErrorBoundary>
  //   );
  // }

  return (
    <>
      {loading &&
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
          backgroundColor: '#1a1a1a',
          color: 'white',
          fontSize: '18px'
        }}>
          Loading Aviator3D Game...
        </div>
      }

      {showSplash &&
        <ErrorBoundary>
          <Suspense fallback={<div>Loading...</div>}>
            <SplashScreen onSplashComplete={() => setShowSplash(false)} />
          </Suspense>
        </ErrorBoundary>
      }

      {showError && (
        <ErrorBoundary>
          <Suspense fallback={<div>Loading...</div>}>
            <ErrorPage
              onRetry={handleRetry}
              onExit={() => window.history.back()}
            />
          </Suspense>
        </ErrorBoundary>
      )}

      <ErrorBoundary>
        <div className="theme-aviator">
          <div className="content-wrapper">
            <Suspense fallback={<div>Loading Aviator3D Game...</div>}>
              <HeaderComponent
                ref={headerRef}
                showPopup={false}
                popupMessage=""
                popupType="error"
                isFadingOut={false}
                closePopup={() => { }}
              />

              <Suspense fallback={<div>Loading Game History...</div>}>
                <GameHistory recentCrashes={recentCrashes} />
              </Suspense>

              <div className="main-layout">
                <div className="game-area-section">
                  <Suspense fallback={<div>Loading Game Area...</div>}>
                    <GameArea />
                  </Suspense>
                  <div className="game-instructions-desktop">
                    <Suspense fallback={<div>Loading Instructions...</div>}>
                      <GameInstructions />
                    </Suspense>
                  </div>
                </div>
                <Suspense fallback={<div>Loading Betting Dashboard...</div>}>
                  <BettingDashboard
                    showCustomPopup={showCustomPopup}
                    onProfileRefresh={() => headerRef.current?.refreshProfile()}
                    onRecentCrashesUpdate={updateRecentCrashes}
                  />
                </Suspense>
              </div>

              <div className="game-instructions-mobile">
                <Suspense fallback={<div>Loading Instructions...</div>}>
                  <GameInstructions />
                </Suspense>
              </div>
            </Suspense>
          </div>
        </div>
      </ErrorBoundary>
    </>
  );
};

export default Aviator3DGameComponent;
