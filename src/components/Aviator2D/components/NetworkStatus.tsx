import React, { useState, useEffect } from 'react';

import './NetworkStatus.css';

interface NetworkStatusProps {
  children: React.ReactNode;
}

const NetworkStatus: React.FC<NetworkStatusProps> = ({ children }) => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showSlowConnection, setShowSlowConnection] = useState(false);
  const [connectionQuality, setConnectionQuality] = useState<'good' | 'slow' | 'poor'>('good');
  const [lastWarningTime, setLastWarningTime] = useState(0);

  // Function to check if we should show warning (with cooldown)
  const shouldShowWarning = () => {
    const now = Date.now();
    const cooldownPeriod = 5 * 60 * 1000; // 5 minutes cooldown
    return (now - lastWarningTime) > cooldownPeriod;
  };

  // Function to show slow connection warning
  const showSlowConnectionWarning = () => {
    if (shouldShowWarning()) {
      setShowSlowConnection(true);
      setLastWarningTime(Date.now());
    }
  };

  useEffect(() => {
    // Monitor online/offline status
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Monitor connection quality using navigator.connection if available
  let connectionCheckInterval: ReturnType<typeof setInterval>;
    
    if ('connection' in navigator) {
      const connection = (navigator as any).connection;
      
      const checkConnectionQuality = () => {
        // Only show warnings for very poor connections
        if (connection.effectiveType === 'slow-2g') {
          setConnectionQuality('poor');
          showSlowConnectionWarning();
        } else if (connection.effectiveType === '2g') {
          setConnectionQuality('slow');
          showSlowConnectionWarning();
        } else {
          setConnectionQuality('good');
          setShowSlowConnection(false);
        }
      };

      connectionCheckInterval = setInterval(checkConnectionQuality, 15000); // Check every 15 seconds
      checkConnectionQuality(); // Initial check
    }

    // Fallback: Check connection quality using ping test
    const pingTest = async () => {
      try {
        const startTime = Date.now();
        const response = await fetch('/favicon.ico', { 
          method: 'HEAD',
          cache: 'no-cache'
        });
        const endTime = Date.now();
        const pingTime = endTime - startTime;

        // Only show slow connection for very poor performance
        if (pingTime > 5000) { // More than 5 seconds - very poor
          setConnectionQuality('poor');
          showSlowConnectionWarning();
        } else if (pingTime > 3000) { // More than 3 seconds - poor
          setConnectionQuality('slow');
          showSlowConnectionWarning();
        } else {
          setConnectionQuality('good');
          setShowSlowConnection(false);
        }
      } catch (error) {
        // Only show error for repeated failures, not single failures
        console.log('Ping test failed:', error);
        // Don't automatically show slow connection for single ping failures
      }
    };

    // Run ping test less frequently - every 30 seconds instead of 10
    const pingInterval = setInterval(pingTest, 30000);
    // Don't run initial test immediately, wait for first interval

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      if (connectionCheckInterval) clearInterval(connectionCheckInterval);
      clearInterval(pingInterval);
    };
  }, []);

  // Auto-hide slow connection warning after 5 seconds
  useEffect(() => {
    if (showSlowConnection) {
      const timer = setTimeout(() => {
        setShowSlowConnection(false);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [showSlowConnection]);

  return (
    <>
      {/* Offline Popup */}
      {!isOnline && (
        <div className="network-popup offline-popup">
          <div className="network-popup-content">
            <div className="network-icon">📡</div>
            <h3>No Internet Connection</h3>
            <p>Please check your internet connection and try again.</p>
            <button 
              className="network-popup-button"
              onClick={() => window.location.reload()}
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Slow Connection Popup */}
      {showSlowConnection && isOnline && (
        <div className="network-popup slow-connection-popup">
          <div className="network-popup-content">
            <div className="network-icon">🐌</div>
            <h3>Slow Connection</h3>
            <p>
              {connectionQuality === 'poor' 
                ? 'Your internet connection is very slow. Game performance may be affected.'
                : 'Your internet connection is slow. Game performance may be affected.'
              }
            </p>
            <button 
              className="network-popup-button"
              onClick={() => setShowSlowConnection(false)}
            >
              Got it
            </button>
          </div>
        </div>
      )}



      {/* Render children */}
      {children}
    </>
  );
};

export default NetworkStatus;
