import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import type { ReactNode } from 'react';
import authService from '../services/auth';
import type { AuthResponse } from '../types/auth';

interface AuthContextType {
  user: AuthResponse | null;
  loading: boolean;
  error: string | null;
  showErrorPage: boolean;
  login: (token: string, providerId: string) => Promise<void>;
  logout: () => void;
  // HeliX compatibility properties
  isAuthenticated: boolean;
  userData: AuthResponse | null;
  apiService: any;
  forceReAuth: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<AuthResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showErrorPage, setShowErrorPage] = useState(false);
  const [hasAttemptedLogin, setHasAttemptedLogin] = useState(false);

  const login = useCallback(async (token: string, providerId: string) => {
    // Prevent duplicate login attempts
    if (hasAttemptedLogin) {
      return;
    }

    setHasAttemptedLogin(true);

    try {
      setLoading(true);
      setError(null);
      setShowErrorPage(false);
      // Check if we already have a valid user with the same token
      const storedUser = localStorage.getItem('authUser');
      if (storedUser) {
        try {
          const userData = JSON.parse(storedUser);
          const storedAuthData = localStorage.getItem('originalAuthData');
          if (storedAuthData) {
            const originalAuth = JSON.parse(storedAuthData);
            // If it's the same token and providerId, don't make API call
            if (originalAuth.token === token && originalAuth.providerId === providerId) {
              setUser(userData);
              if (userData.myToken) {
                localStorage.setItem('casinoAuthToken', userData.myToken);
                localStorage.setItem('authToken', userData.myToken);
              }
              // setLoading(false);
              // return;
            }
          }
        } catch (err) {
          console.error('Error checking stored user data:', err);
        }
      }

      // For invalid provider IDs, show error page immediately
      if (providerId === 'invalid-provider') {
        setShowErrorPage(true);
        setLoading(false);
        return;
      }

      const authData = { token, providerId };
      const response = await authService.casinoLogin(authData);

      if (response.errorCode === 0) {
        setUser(response);
        // Store in localStorage for persistence
        localStorage.setItem('authUser', JSON.stringify(response));
        // Store token for API calls
        if (response.myToken) {
          localStorage.setItem('casinoAuthToken', response.myToken);
          localStorage.setItem('authToken', response.myToken);
        }
      } else {
        console.error('Login failed:', response.message);
        setError(response.message || 'Authentication failed');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Authentication failed';

      // Check if we should show error page for specific errors
      if (errorMessage === 'SHOW_ERROR_PAGE') {
        setShowErrorPage(true);
      } else {
        setError(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  }, [hasAttemptedLogin]);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('authUser');
    localStorage.removeItem('originalAuthData');
    localStorage.removeItem('casinoAuthToken');
    localStorage.removeItem('authToken');
  }, []);

  useEffect(() => {
    // Check for auth data in URL on component mount
    const authData = authService.extractAuthFromURL();

    if (authData) {
      // Store the original auth data for future use
      localStorage.setItem('originalAuthData', JSON.stringify(authData));
      login(authData.token, authData.providerId);
    } else {
      // Check localStorage for existing session
      const storedUser = localStorage.getItem('authUser');
      const storedAuthData = localStorage.getItem('originalAuthData');

      if (storedUser) {
        try {
          const userData = JSON.parse(storedUser);
          setUser(userData);
          // Store token for API calls
          if (userData.myToken) {
            localStorage.setItem('casinoAuthToken', userData.myToken);
            localStorage.setItem('authToken', userData.myToken);
          }
          setLoading(false);
        } catch (err) {
          console.error('Error parsing stored user data:', err);
          localStorage.removeItem('authUser');
          setLoading(false);
        }
      } else if (storedAuthData) {
        // If no user data but we have original auth data, use that
        try {
          const originalAuth = JSON.parse(storedAuthData);
          login(originalAuth.token, originalAuth.providerId);
        } catch (err) {
          console.error('Error parsing stored auth data:', err);
          localStorage.removeItem('originalAuthData');
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    }
  }, []);

  const forceReAuth = useCallback(() => {
    logout();
    // Trigger re-authentication
    const authData = authService.extractAuthFromURL();
    if (authData) {
      login(authData.token, authData.providerId);
    }
  }, [logout, login]);

  const value: AuthContextType = useMemo(() => ({
    user,
    loading,
    error,
    showErrorPage,
    login,
    logout,
    // HeliX compatibility properties
    isAuthenticated: !!user,
    userData: user,
    apiService: null, // We'll implement this later if needed
    forceReAuth,
  }), [user, loading, error, showErrorPage, login, logout, forceReAuth]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
