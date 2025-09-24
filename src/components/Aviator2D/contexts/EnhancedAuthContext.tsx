import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { ReactNode } from 'react';
import { parseGameUrl } from '../utils/enhancedUrlParser';
import { enhancedApiService } from '../utils/enhancedApiService';

interface UserData {
  [key: string]: any;
}

interface AuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  errorType: string | null; // 'token_error', 'provider_error', 'game_error', 'network_error'
  userData: UserData | null;
  token: string | null;
  providerId: string | null;
  gameId: string | null;
  lastLoginAttempt: number | null;
  balance: number | null;
  currency: string | null;
  displayName: string | null;
}

interface AuthContextValue extends AuthState {
  reAuthenticate: () => Promise<boolean>;
  forceReAuth: () => Promise<void>;
  retryAuth: () => Promise<void>;
  logout: () => void;
  clearError: () => void;
  checkTokenValidity: () => Promise<boolean>;
  enhancedApiService: typeof enhancedApiService;
  updateBalance: (newBalance: number) => void;
  updateDisplayName: (newDisplayName: string) => void;
}

const EnhancedAuthContext = createContext<AuthContextValue | undefined>(undefined);

export const useEnhancedAuth = (): AuthContextValue => {
  const context = useContext(EnhancedAuthContext);
  if (!context) {
    throw new Error('useEnhancedAuth must be used within an EnhancedAuthProvider');
  }
  return context;
};

interface EnhancedAuthProviderProps {
  children: ReactNode;
}

export const EnhancedAuthProvider: React.FC<EnhancedAuthProviderProps> = ({ children }) => {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    isLoading: true,
    error: null,
    errorType: null,
    userData: null,
    token: null,
    providerId: null,
    gameId: null,
    lastLoginAttempt: null,
    balance: null,
    currency: 'INR',
    displayName: null
  });

  // Initialize authentication on app load
  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = useCallback(async () => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true, error: null, errorType: null }));

      // Parse URL to get token, providerId, and gameId
      const urlData = parseGameUrl();

      if (!urlData.isValid) {
        const errorMsg = '❌ Invalid URL format. Expected: /{token}/{providerId}/{gameId}';
        console.error('❌ EnhancedAuthContext:', errorMsg);
        setAuthState(prev => ({
          ...prev,
          error: errorMsg,
          errorType: 'url_error',
          isLoading: false
        }));
        return;
      }

      // Validate game ID (only "04" is allowed for Aviator2D)
      if (urlData.gameId !== "04") {
        const errorMsg = `❌ Game ID "${urlData.gameId}" is not allowed. Only game ID "04" is supported.`;
        console.error('❌ EnhancedAuthContext:', errorMsg);
        setAuthState(prev => ({
          ...prev,
          error: errorMsg,
          errorType: 'game_error',
          isLoading: false
        }));
        return;
      }

      // Check if this is a simple route - use stored auth data from main AuthContext
      const storedUser = localStorage.getItem('authUser');
      const storedToken = localStorage.getItem('casinoAuthToken') || localStorage.getItem('authToken');

      if (storedUser && storedToken) {
        try {
          const userData = JSON.parse(storedUser);

          setAuthState(prev => ({
            ...prev,
            isAuthenticated: true,
            userData: userData,
            token: storedToken,
            providerId: urlData.providerId,
            gameId: urlData.gameId,
            balance: userData.balance || null,
            currency: userData.currency || 'INR',
            displayName: userData.displayName || userData.userName || 'Player',
            error: null,
            errorType: null,
            isLoading: false,
            lastLoginAttempt: Date.now()
          }));

          // Set token in API service
          enhancedApiService.setToken(storedToken);

          return;
        } catch (err) {
          console.error('Error parsing stored user data:', err);
        }
      }

      // Validate token and providerId
      if (!urlData.token || !urlData.providerId) {
        const errorMsg = '❌ Missing token or provider ID. Please check your URL.';
        console.error('❌ EnhancedAuthContext:', errorMsg);
        setAuthState(prev => ({
          ...prev,
          error: errorMsg,
          errorType: 'token_error',
          isLoading: false
        }));
        return;
      }

      // Store URL data
      setAuthState(prev => ({
        ...prev,
        token: urlData.token,
        providerId: urlData.providerId,
        gameId: urlData.gameId
      }));


      // Attempt casino login
      const loginResult = await enhancedApiService.casinoLogin(urlData.token, urlData.providerId);

      if (loginResult.success) {

        setAuthState(prev => ({
          ...prev,
          isAuthenticated: true,
          userData: loginResult.data,
          token: urlData.token,
          providerId: urlData.providerId,
          gameId: urlData.gameId,
          balance: loginResult.data?.balance || null,
          currency: loginResult.data?.currency || 'INR',
          displayName: loginResult.data?.displayName || loginResult.data?.userName || 'Player',
          error: null,
          errorType: null,
          isLoading: false,
          lastLoginAttempt: Date.now()
        }));
      } else {
        // Handle specific error types
        let errorType = 'login_error';
        let errorMessage = '❌ Casino login failed';

        if (loginResult.errorCode === 401) {
          errorType = 'token_error';
          errorMessage = '❌ Invalid token. Please check your authentication credentials.';
        } else if (loginResult.errorCode === 403) {
          errorType = 'provider_error';
          errorMessage = '❌ Access denied. Please check your provider ID.';
        } else if (loginResult.errorCode === 404) {
          errorType = 'provider_error';
          errorMessage = '❌ Provider not found. Please check your provider ID.';
        } else if (loginResult.errorCode === 500) {
          errorType = 'server_error';
          errorMessage = '❌ Server error. Please try again later.';
        } else if (loginResult.errorCode === -1) {
          errorType = 'network_error';
          errorMessage = '❌ Network error. Please check your internet connection.';
        } else {
          errorMessage = `❌ ${loginResult.errorMessage || 'Login failed'}`;
        }

        console.error('❌ EnhancedAuthContext: Casino login failed:', errorMessage);
        setAuthState(prev => ({
          ...prev,
          error: errorMessage,
          errorType,
          isAuthenticated: false,
          isLoading: false,
          lastLoginAttempt: Date.now()
        }));

        // Clear any invalid stored tokens
        enhancedApiService.clearStoredTokens();
      }
    } catch (error: any) {
      console.error('💥 EnhancedAuthContext: Authentication error:', error);

      let errorType = 'network_error';
      let errorMessage = '❌ Authentication failed';

      if (error instanceof Error) {
        if (error.name === 'TypeError' && error.message.includes('fetch')) {
          errorMessage = '❌ Network error. Please check your internet connection and try again.';
        } else if (error.name === 'AbortError') {
          errorMessage = '❌ Request timeout. Please check your connection and try again.';
        } else if (error.message.includes('Failed to fetch')) {
          errorMessage = '❌ Cannot connect to server. Please check your internet connection.';
        } else if (error.message.includes('Unexpected token')) {
          errorType = 'server_error';
          errorMessage = '❌ Invalid response from server. Please try again.';
        } else if (error.message) {
          errorMessage = `❌ ${error.message}`;
        }
      }

      setAuthState(prev => ({
        ...prev,
        error: errorMessage,
        errorType,
        isAuthenticated: false,
        isLoading: false,
        lastLoginAttempt: Date.now()
      }));

      // Clear any invalid stored tokens
      enhancedApiService.clearStoredTokens();
    }
  }, []);

  // Re-authenticate when token expires
  const reAuthenticate = useCallback(async (): Promise<boolean> => {
    try {
      setAuthState(prev => ({ ...prev, error: null, errorType: null, isLoading: true }));

      const urlData = parseGameUrl();

      if (!urlData.isValid) {
        throw new Error('❌ Invalid URL format. Expected: /{token}/{providerId}/{gameId}');
      }

      if (urlData.gameId !== "04") {
        throw new Error(`❌ Game ID "${urlData.gameId}" is not allowed. Only game ID "04" is supported.`);
      }

      // Check if this is a simple route - use stored auth data
      const storedUser = localStorage.getItem('authUser');
      const storedToken = localStorage.getItem('casinoAuthToken') || localStorage.getItem('authToken');

      if (storedUser && storedToken) {
        setAuthState(prev => ({
          ...prev,
          isAuthenticated: true,
          error: null,
          errorType: null,
          isLoading: false,
          lastLoginAttempt: Date.now()
        }));
        return true;
      }

      if (!urlData.token || !urlData.providerId) {
        throw new Error('❌ Missing token or provider ID. Please check your URL.');
      }

      const loginResult = await enhancedApiService.casinoLogin(urlData.token, urlData.providerId);

      if (loginResult.success) {

        setAuthState(prev => ({
          ...prev,
          isAuthenticated: true,
          userData: loginResult.data,
          token: urlData.token,
          providerId: urlData.providerId,
          gameId: urlData.gameId,
          balance: loginResult.data?.balance || null,
          currency: loginResult.data?.currency || 'INR',
          error: null,
          errorType: null,
          isLoading: false,
          lastLoginAttempt: Date.now()
        }));
        return true;
      } else {
        // Handle specific error types for re-authentication
        let errorType = 'login_error';
        let errorMessage = '❌ Re-authentication failed';

        if (loginResult.errorCode === 401) {
          errorType = 'token_error';
          errorMessage = '❌ Token expired. Please refresh the page.';
        } else if (loginResult.errorCode === 403) {
          errorType = 'provider_error';
          errorMessage = '❌ Access denied. Please check your provider ID.';
        } else if (loginResult.errorCode === 404) {
          errorType = 'provider_error';
          errorMessage = '❌ Provider not found. Please check your provider ID.';
        } else if (loginResult.errorCode === 500) {
          errorType = 'server_error';
          errorMessage = '❌ Server error. Please try again later.';
        } else if (loginResult.errorCode === -1) {
          errorType = 'network_error';
          errorMessage = '❌ Network error. Please check your internet connection.';
        } else {
          errorMessage = `❌ ${loginResult.errorMessage || 'Re-authentication failed'}`;
        }

        // Log the error type for debugging
        throw new Error(errorMessage);
      }
    } catch (error: any) {
      console.error('💥 EnhancedAuthContext: Re-authentication error:', error);

      let errorType = 'network_error';
      let errorMessage = '❌ Re-authentication failed';

      if (error instanceof Error) {
        if (error.name === 'TypeError' && error.message.includes('fetch')) {
          errorMessage = '❌ Network error. Please check your internet connection and try again.';
        } else if (error.name === 'AbortError') {
          errorMessage = '❌ Request timeout. Please check your connection and try again.';
        } else if (error.message.includes('Failed to fetch')) {
          errorMessage = '❌ Cannot connect to server. Please check your internet connection.';
        } else if (error.message.includes('Unexpected token')) {
          errorType = 'server_error';
          errorMessage = '❌ Invalid response from server. Please try again.';
        } else if (error.message) {
          errorMessage = error.message;
        }
      }

      setAuthState(prev => ({
        ...prev,
        error: errorMessage,
        errorType,
        isAuthenticated: false,
        isLoading: false,
        lastLoginAttempt: Date.now()
      }));

      // Clear invalid tokens
      enhancedApiService.clearStoredTokens();
      return false;
    }
  }, []);

  // Force re-authentication (for manual token refresh)
  const forceReAuth = useCallback(async (): Promise<void> => {
    setAuthState(prev => ({
      ...prev,
      isAuthenticated: false,
      userData: null,
      error: null,
      errorType: null
    }));
    enhancedApiService.clearStoredTokens();
    await initializeAuth();
  }, [initializeAuth]);

  // Retry authentication (for error page)
  const retryAuth = useCallback(async (): Promise<void> => {
    setAuthState(prev => ({ ...prev, error: null, errorType: null, isLoading: true }));
    await initializeAuth();
  }, [initializeAuth]);

  // Logout function
  const logout = useCallback((): void => {
    enhancedApiService.logout();
    setAuthState(prev => ({
      ...prev,
      isAuthenticated: false,
      userData: null,
      error: null,
      errorType: null
    }));
  }, []);

  // Clear error
  const clearError = useCallback((): void => {
    setAuthState(prev => ({ ...prev, error: null, errorType: null }));
  }, []);

  // Update balance function
  const updateBalance = useCallback((newBalance: number): void => {
    setAuthState(prev => {
      return { ...prev, balance: newBalance };
    });
  }, [authState.balance]);

  // Update display name function
  const updateDisplayName = useCallback((newDisplayName: string): void => {
    setAuthState(prev => {
      return { ...prev, displayName: newDisplayName };
    });
  }, []);

  // Check if token needs refresh
  const checkTokenValidity = useCallback(async (): Promise<boolean> => {
    if (!authState.isAuthenticated || !authState.token) {
      return false;
    }

    try {
      const isValid = await enhancedApiService.validateToken(authState.token);
      if (!isValid) {
        await reAuthenticate();
      }
      return isValid;
    } catch (error) {
      console.error('🔐 EnhancedAuthContext: Token validation error:', error);
      return false;
    }
  }, [authState.isAuthenticated, authState.token, reAuthenticate]);

  // Auto-refresh token every 5 minutes
  useEffect(() => {
    if (authState.isAuthenticated) {
      const interval = setInterval(() => {
        checkTokenValidity();
      }, 5 * 60 * 1000); // 5 minutes

      return () => clearInterval(interval);
    }
  }, [authState.isAuthenticated, checkTokenValidity]);

  const value: AuthContextValue = {
    ...authState,
    reAuthenticate,
    forceReAuth,
    retryAuth,
    logout,
    clearError,
    checkTokenValidity,
    enhancedApiService,
    updateBalance,
    updateDisplayName
  };

  return (
    <EnhancedAuthContext.Provider value={value}>
      {children}
    </EnhancedAuthContext.Provider>
  );
};
