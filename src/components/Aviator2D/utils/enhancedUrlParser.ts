// Enhanced URL Parser utility for casino game URLs
// Expected format: https://host/{token}/{providerId}/{gameId}

interface ParsedUrlData {
  token: string | null;
  providerId: string | null;
  gameId: string | null;
  isValid: boolean;
  error: string | null;
}

export const parseGameUrl = (): ParsedUrlData => {
  const pathSegments = window.location.pathname.split('/').filter(segment => segment);
  
  // Check if it's a simple route (like /aviator) - use same logic as other games
  if (pathSegments.length === 1 && pathSegments[0] === 'aviator') {
    // Use the same auth service as other games to extract token from URL
    // This will check localStorage for existing auth data
    const storedAuthData = localStorage.getItem('originalAuthData');
    if (storedAuthData) {
      try {
        const authData = JSON.parse(storedAuthData);
        
        const result: ParsedUrlData = {
          token: authData.token,
          providerId: authData.providerId,
          gameId: '04',
          isValid: true,
          error: null
        };
        
        return result;
      } catch (err) {
        console.error('Error parsing stored auth data:', err);
      }
    }
    
    // If no stored auth data, return invalid
    return {
      token: null,
      providerId: null,
      gameId: null,
      isValid: false,
      error: 'No authentication data found. Please access via /{token}/{providerId}/04 or ensure you have valid auth data.'
    };
  }
  
  // Require exactly 3 segments: token, providerId, gameId
  if (pathSegments.length === 3) {
    const token = pathSegments[0];
    const providerId = pathSegments[1];
    const gameId = pathSegments[2];
    
    // Validate token format (basic check)
    if (!token || token.length < 10) {
      return {
        token: null,
        providerId: null,
        gameId: null,
        isValid: false,
        error: 'Token is too short or invalid'
      };
    }
    
    // Validate providerId format (basic check)
    if (!providerId || providerId.length < 3) {
      return {
        token: null,
        providerId: null,
        gameId: null,
        isValid: false,
        error: 'Provider ID is too short or invalid'
      };
    }
    
    // Validate gameId (only "04" is allowed for Aviator2D)
    if (gameId !== "04") {
      return {
        token: null,
        providerId: null,
        gameId: null,
        isValid: false,
        error: `Game ID "${gameId}" is not supported. Only "04" is allowed.`
      };
    }
    
    const result: ParsedUrlData = {
      token,
      providerId,
      gameId,
      isValid: true,
      error: null
    };
    
    return result;
  }
  
  const result: ParsedUrlData = {
    token: null,
    providerId: null,
    gameId: null,
    isValid: false,
    error: 'Invalid URL format. Expected: /aviator or /{token}/{providerId}/04'
  };
  
  return result;
};

export const getBaseUrl = (): string => {
  return window.location.origin;
};

export const buildGameUrl = (token: string, providerId: string, gameId: string = "04"): string => {
  return `${getBaseUrl()}/${token}/${providerId}/${gameId}`;
};

export const validateTokenFormat = (token: string): boolean => {
  if (!token || typeof token !== 'string') return false;
  if (token.length < 10) return false;
  if (token.includes(' ')) return false;
  return true;
};

export const validateProviderIdFormat = (providerId: string): boolean => {
  if (!providerId || typeof providerId !== 'string') return false;
  if (providerId.length < 3) return false;
  if (providerId.includes(' ')) return false;
  return true;
};
