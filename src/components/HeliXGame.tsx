import React, { useState, useEffect, useRef, Suspense, lazy } from 'react';
import './HeliXGame.css';
import './HeliX/global.css';
import './HeliX/tailwind.css';
import './HeliX/fonts.css';
import './HeliX/index.css';
import { useAuth } from '../contexts/AuthContext';

const GameHistory = lazy(() => import('./HeliX/GameHistory'));
const HeaderComponent = lazy(() => import("./HeliX/Header"));
const GameArea = lazy(() => import("./HeliX/GameArea"));
const BettingDashboard = lazy(() => import("./HeliX/BettingDashboard"));
const GameInstructions = lazy(() => import("./HeliX/HeliXGameInstructions"));
const SplashScreen = lazy(() => import("./HeliX/SplashScreen"));
const ErrorPage = lazy(() => import("./HeliX/ErrorPage"));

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
        <div className="helix-error-container">
          <h1>Something went wrong</h1>
          <p>{this.state.error?.message}</p>
          <button onClick={() => window.location.reload()} className="reload-button">
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const HeliXGame: React.FC = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [recentCrashes, setRecentCrashes] = useState<any[]>([]);
  const { loading, error: authError } = useAuth();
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

  // Custom popup function - Exact Aviator3D styling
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

    // Add styles - Exact Aviator3D positioning and styling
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

    // Auto remove after 3 seconds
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

  // Prevent page refresh
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
      return '';
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent F5, Ctrl+R, Ctrl+F5
      if (e.key === 'F5' || (e.ctrlKey && e.key === 'r') || (e.ctrlKey && e.shiftKey && e.key === 'R')) {
        e.preventDefault();
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleSplashComplete = () => {
    setShowSplash(false);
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
  //       Loading HeliX Game...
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

  // if (showError || authError) {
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
          Loading HeliX Game...
        </div>
      }

      {showSplash &&
        <ErrorBoundary>
          <Suspense fallback={<div>Loading...</div>}>
            <SplashScreen onSplashComplete={() => setShowSplash(false)} />
          </Suspense>
        </ErrorBoundary>
      }

      {(showError || authError) && (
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
        <div className="theme-helix">
          <div className="content-wrapper">
            <Suspense fallback={<div>Loading HeliX Game...</div>}>
              <HeaderComponent
                ref={headerRef}
                showPopup={false}
                popupMessage=""
                popupType="error"
                isFadingOut={false}
                closePopup={() => { }}
              />

              <GameHistory recentCrashes={recentCrashes} />

              <div className="main-layout">
                <div className="game-area-section">
                  <GameArea />
                  <div className="game-instructions-desktop">
                    <GameInstructions />
                  </div>
                </div>
                <BettingDashboard
                  showCustomPopup={showCustomPopup}
                  onProfileRefresh={() => headerRef.current?.refreshProfile()}
                  onRecentCrashesUpdate={updateRecentCrashes}
                />
                {/* Mobile Instructions */}
                <div className="game-instructions-mobile">
                  <GameInstructions />
                </div>
              </div>
            </Suspense>
          </div>
        </div>
      </ErrorBoundary>
    </>
  );
};

export default HeliXGame;
