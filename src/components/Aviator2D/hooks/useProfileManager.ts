import { useState, useEffect, useCallback, useRef } from 'react';

interface ProfileData {
  displayName: string;
  balance: number;
  userId: string;
  currency: string;
  lastUpdated: number;
}

interface UseProfileManagerReturn {
  profileData: ProfileData | null;
  isLoading: boolean;
  error: string | null;
  refreshProfile: (reason?: string) => void;
  forceRefreshProfile: () => void;
  fetchProfile: (reason?: string, force?: boolean) => Promise<ProfileData | null>;
  shouldFetchProfile: (reason?: string) => boolean;
}

export const useProfileManager = (onDisplayNameUpdate?: (displayName: string) => void): UseProfileManagerReturn => {
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [lastFetchTime, setLastFetchTime] = useState(0);
  const [fetchCount, setFetchCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  
  // Configuration for when to fetch profile
  const FETCH_INTERVALS = {
    INITIAL: 0,           // Fetch immediately on mount
    AFTER_BET: 0,         // Fetch immediately after placing bet
    AFTER_CASHOUT: 0,     // Fetch immediately after cashout
    AFTER_ERROR: 5000,    // Fetch 5 seconds after error
    MIN_INTERVAL: 10000,  // Minimum 10 seconds between fetches
    MAX_INTERVALS: 20     // Maximum 20 fetches per minute (increased for game operations)
  };

  // Check if we should fetch profile based on various conditions
  const shouldFetchProfile = useCallback((reason = 'manual') => {
    const now = Date.now();
    const timeSinceLastFetch = now - lastFetchTime;
    
    // Always fetch if no profile data exists
    if (!profileData) {
      console.log('🔄 ProfileManager: Fetching profile - no existing data');
      return true;
    }
    
    // Check specific reason intervals FIRST (before rate limiting)
    switch (reason) {
      case 'after_bet':
        // For after_bet, allow immediate fetch regardless of rate limits
        console.log(`🔄 ProfileManager: Allowing immediate fetch after bet - reason: ${reason}`);
        return true;
      case 'after_cashout':
        // For after_cashout, allow immediate fetch regardless of rate limits
        console.log(`🔄 ProfileManager: Allowing immediate fetch after cashout - reason: ${reason}`);
        return true;
      case 'after_error':
        // For after_error, allow immediate fetch regardless of rate limits
        console.log(`🔄 ProfileManager: Allowing immediate fetch after error - reason: ${reason}`);
        return true;
    }
    
    // Check maximum fetch rate only for manual/other reasons
    if (fetchCount >= FETCH_INTERVALS.MAX_INTERVALS) {
      console.log(`🔄 ProfileManager: Skipping fetch - rate limit reached (${fetchCount}/${FETCH_INTERVALS.MAX_INTERVALS})`);
      return false;
    }
    
    // Check general minimum interval only for manual/other reasons
    if (timeSinceLastFetch < FETCH_INTERVALS.MIN_INTERVAL) {
      console.log(`🔄 ProfileManager: Skipping fetch - too soon (${timeSinceLastFetch}ms < ${FETCH_INTERVALS.MIN_INTERVAL}ms)`);
      return false;
    }
    
    console.log(`🔄 ProfileManager: Fetching profile - reason: ${reason}, time since last: ${timeSinceLastFetch}ms`);
    return true;
  }, [profileData, lastFetchTime, fetchCount]);

  // Fetch profile data from API
  const fetchProfile = useCallback(async (reason = 'manual', force = false) => {
    if (!force && !shouldFetchProfile(reason)) {
      return profileData;
    }

    try {
      setIsLoading(true);
      setError(null);
      
      const storedToken = localStorage.getItem('casinoAuthToken') || localStorage.getItem('authToken');
      
      if (!storedToken) {
        console.log('❌ ProfileManager: No token found for profile fetch');
        setError('No authentication token found');
        return null;
      }

      console.log(`🔄 ProfileManager: Fetching profile - reason: ${reason}`);
      
      const response = await fetch('https://casino.api.progames.bet/api/v1/profile/info', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${storedToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Profile fetch failed`);
      }

      const data = await response.json();
      
      if (data.errorCode === 0) {
        const newProfileData = {
          displayName: data.displayName || data.userName || 'Player',
          balance: data.balance || 0,
          userId: data.userId,
          currency: data.currency || 'USD',
          lastUpdated: Date.now()
        };
        
        // Only update if data actually changed to prevent unnecessary re-renders
        if (!profileData || 
            profileData.balance !== newProfileData.balance || 
            profileData.currency !== newProfileData.currency ||
            profileData.displayName !== newProfileData.displayName) {
          setProfileData(newProfileData);
          console.log('✅ ProfileManager: Profile updated with new data:', newProfileData);
          
          // Update display name in auth context if it changed
          if (onDisplayNameUpdate && profileData?.displayName !== newProfileData.displayName) {
            onDisplayNameUpdate(newProfileData.displayName);
          }
        } else {
          console.log('✅ ProfileManager: Profile data unchanged, skipping update');
        }
        
        setLastFetchTime(Date.now());
        setFetchCount(prev => prev + 1);
        
        return newProfileData;
      } else {
        throw new Error(data.errorMessage || 'Profile fetch failed');
      }
    } catch (error) {
      console.error('❌ ProfileManager: Error fetching profile:', error);
      if (error instanceof Error) {
        setError(error.message);
      } else {
        setError('Unknown error occurred');
      }
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [shouldFetchProfile, profileData]);

  // Smart profile refresh based on reason
  const refreshProfile = useCallback((reason = 'manual') => {
    console.log(`🔄 ProfileManager: Profile refresh requested - reason: ${reason}`);
    
    // Debounce rapid successive calls to prevent excessive API calls
    if (reason === 'after_bet' || reason === 'after_cashout') {
      const now = Date.now();
      if (now - lastFetchTime < 1000) { // 1 second debounce
        console.log(`🔄 ProfileManager: Debouncing ${reason} - too soon after last fetch`);
        return;
      }
    }
    
    // Schedule fetch based on reason
    let delay = 0;
    
    switch (reason) {
      case 'after_bet':
        delay = FETCH_INTERVALS.AFTER_BET;
        break;
      case 'after_cashout':
        delay = FETCH_INTERVALS.AFTER_CASHOUT;
        break;
      case 'after_error':
        delay = FETCH_INTERVALS.AFTER_ERROR;
        break;
      case 'immediate':
        delay = 0;
        break;
      default:
        delay = 0;
    }
    
    if (delay > 0) {
      console.log(`🔄 ProfileManager: Scheduling profile fetch in ${delay}ms - reason: ${reason}`);
      setTimeout(() => {
        fetchProfile(reason);
      }, delay);
    } else {
      fetchProfile(reason);
    }
  }, [fetchProfile, lastFetchTime]);

  // Force refresh profile (ignores all conditions)
  const forceRefreshProfile = useCallback(() => {
    console.log('🔄 ProfileManager: Force refresh profile requested');
    fetchProfile('force', true);
  }, [fetchProfile]);

  // Reset fetch count every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setFetchCount(0);
      console.log('🔄 ProfileManager: Reset fetch count');
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, []);

  // Initial fetch on mount
  useEffect(() => {
    fetchProfile('initial');
  }, [fetchProfile]);

  return {
    profileData,
    isLoading,
    error,
    refreshProfile,
    forceRefreshProfile,
    fetchProfile,
    shouldFetchProfile
  };
};
