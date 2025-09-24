// Enhanced API Service for casino game with Bearer token authentication and casino login

interface LoginResponse {
  success: boolean;
  data?: any;
  error?: string;
  errorCode: number;
  errorMessage?: string;
}

interface ApiResponse {
  errorCode: number;
  errorMessage?: string;
  [key: string]: any;
}

class EnhancedApiService {
  private myToken: string | null;
  private isAuthenticated: boolean;
  private readonly baseUrl: string;
  private readonly loginEndpoint: string;
  private readonly profileEndpoint: string;
  private readonly aviatorEndpoints: {
    placeBet: string;
    cashOut: string;
    recentCrash: string;
    allBets: string;
    myBets: string;
  };

  constructor() {
    this.myToken = null;
    this.isAuthenticated = false;
    this.baseUrl = 'https://casino.api.progames.bet/api/v1';
    this.loginEndpoint = '/auth/casinoLogin';
    this.profileEndpoint = '/profile/info';
    this.aviatorEndpoints = {
      placeBet: '/aviator/placeBet',
      cashOut: '/aviator/cashOut',
      recentCrash: '/aviator/recentCrash',
      allBets: '/aviator/allBets',
      myBets: '/aviator/myBets'
    };

  }

  // Set the Bearer token
  setToken(token: string | null): void {
    if (!token || typeof token !== 'string' || token.trim().length === 0) {
      this.myToken = null;
      this.isAuthenticated = false;
      localStorage.removeItem('casinoAuthToken');
      localStorage.removeItem('authToken');
      return;
    }

    this.myToken = token;
    this.isAuthenticated = true;

    // Store token in localStorage for existing components to use
    localStorage.setItem('casinoAuthToken', token);
    localStorage.setItem('authToken', token); // Keep both for compatibility
  }

  // Get current token
  getToken(): string | null {
    return this.myToken;
  }

  // Check if authenticated
  isTokenValid(): boolean {

    if (!this.myToken || !this.isAuthenticated) {
      return false;
    }

    // Basic token format validation
    if (this.myToken.length < 10) {
      this.setToken(null);
      return false;
    }

    return true;
  }

  // Get headers with Bearer token
  getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (this.myToken) {
      headers['Authorization'] = `Bearer ${this.myToken}`;
    } else {
      console.log('❌ EnhancedApiService: No token available for Authorization header');
    }

    return headers;
  }

  // Casino Login API call
  async casinoLogin(token: string, providerId: string): Promise<LoginResponse> {
    try {

      // Validate input parameters
      if (!token || typeof token !== 'string' || token.trim().length === 0) {
        console.error('❌ EnhancedApiService: Invalid token provided');
        return {
          success: false,
          error: 'Invalid token provided',
          errorCode: -1,
          errorMessage: 'Invalid token provided'
        };
      }

      if (!providerId || typeof providerId !== 'string' || providerId.trim().length === 0) {
        console.error('❌ EnhancedApiService: Invalid providerId provided');
        return {
          success: false,
          error: 'Invalid providerId provided',
          errorCode: -1,
          errorMessage: 'Invalid providerId provided'
        };
      }

      const response = await fetch(`${this.baseUrl}${this.loginEndpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token,
          providerId
        }),
        // Add timeout
        signal: AbortSignal.timeout(30000) // 30 seconds timeout
      });


      if (!response.ok) {
        console.error('❌ EnhancedApiService: Casino login API request failed with status:', response.status);
        return {
          success: false,
          error: `Casino login request failed with status: ${response.status}`,
          errorCode: response.status,
          errorMessage: `HTTP ${response.status}: Casino login failed`
        };
      }

      const data: ApiResponse = await response.json();

      // Check for successful login
      if (data.errorCode === 0 && data.myToken) {
        this.setToken(data.myToken);
        return {
          success: true,
          data: data,
          errorCode: 0
        };
      } else {
        console.error('❌ EnhancedApiService: Casino login failed with errorCode:', data.errorCode);
        console.error('❌ EnhancedApiService: Error message:', data.errorMessage);

        // Return detailed error information
        return {
          success: false,
          error: data.errorMessage || 'Casino login failed',
          errorCode: data.errorCode || -1,
          errorMessage: data.errorMessage || 'Casino login failed'
        };
      }
    } catch (error) {
      console.error('💥 EnhancedApiService: Network error during casino login:', error);

      let errorCode = -1;
      let errorMessage = 'Network error during casino login';

      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          errorCode = -2;
          errorMessage = 'Request timeout. Please check your connection and try again.';
        } else if (error.name === 'TypeError' && error.message.includes('fetch')) {
          errorCode = -3;
          errorMessage = 'Network error. Please check your internet connection.';
        } else if (error.message.includes('Failed to fetch')) {
          errorCode = -4;
          errorMessage = 'Cannot connect to server. Please check your internet connection.';
        } else if (error.message) {
          errorMessage = error.message;
        }
      }

      return {
        success: false,
        error: errorMessage,
        errorCode,
        errorMessage
      };
    }
  }

  // Validate existing token
  async validateToken(token: string): Promise<boolean> {
    if (!token) {
      return false;
    }

    try {
      const response = await fetch(`${this.baseUrl}${this.profileEndpoint}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        signal: AbortSignal.timeout(10000) // 10 seconds timeout
      });

      if (!response.ok) {
        return false;
      }

      const data: ApiResponse = await response.json();

      if (data.errorCode === 0) {
        return true;
      } else {
        return false;
      }
    } catch (error) {
      return false;
    }
  }

  // Generic API request method for custom endpoints
  async makeRequest(endpoint: string, options: RequestInit = {}): Promise<ApiResponse> {

    if (!this.isTokenValid()) {
      throw new Error('No valid token available');
    }

    const url = endpoint.startsWith('http') ? endpoint : `${this.baseUrl}${endpoint}`;

    const requestOptions: RequestInit = {
      ...options,
      headers: {
        ...this.getHeaders(),
        ...options.headers,
      },
      signal: AbortSignal.timeout(30000) // 30 seconds timeout
    };

    try {
      const response = await fetch(url, requestOptions);

      // Check for unauthorized response
      if (response.status === 401 || response.status === 403) {
        this.setToken(null);
        throw new Error('Token unauthorized or expired');
      }

      const data: ApiResponse = await response.json();

      // Check if token is invalid/expired
      if (data.errorCode && (data.errorMessage?.includes('invalid token') || data.errorMessage?.includes('expired') || data.errorMessage?.includes('unauthorized'))) {
        this.setToken(null);
        throw new Error('Token expired or invalid');
      }

      return data;
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes('Token')) {
          throw error;
        }
        throw new Error(`API request failed: ${error.message}`);
      } else {
        throw new Error('API request failed: Unknown error');
      }
    }
  }

  // Aviator specific API methods
  async placeBet(roundId: string, amount: number, betType: string): Promise<ApiResponse> {
    return this.makeRequest(this.aviatorEndpoints.placeBet, {
      method: 'POST',
      body: JSON.stringify({
        roundId,
        amount,
        betType
      })
    });
  }

  async cashOut(betId: string, roundId: string, cashOutRate: number, collectType: string = "MANUAL", gameId: string = '04'): Promise<ApiResponse> {
    return this.makeRequest(this.aviatorEndpoints.cashOut, {
      method: 'POST',
      body: JSON.stringify({
        betId,
        roundId,
        cashOutRate,
        collectType,
        gameId
      })
    });
  }

  async getRecentCrashes(): Promise<ApiResponse> {
    return this.makeRequest(this.aviatorEndpoints.recentCrash, {
      method: 'GET'
    });
  }

  async getAllBets(): Promise<ApiResponse> {
    return this.makeRequest(this.aviatorEndpoints.allBets, {
      method: 'GET'
    });
  }

  async getMyBets(): Promise<ApiResponse> {
    return this.makeRequest(this.aviatorEndpoints.myBets, {
      method: 'GET'
    });
  }

  // Fetch user profile information including balance
  async fetchProfileInfo(): Promise<ApiResponse> {
    return this.makeRequest(this.profileEndpoint, {
      method: 'GET'
    });
  }

  // Clear token (logout)
  logout(): void {
    this.setToken(null);
  }

  // Clear all stored tokens
  clearStoredTokens(): void {
    localStorage.removeItem('casinoAuthToken');
    localStorage.removeItem('authToken');
    this.myToken = null;
    this.isAuthenticated = false;
  }
}

// Create singleton instance
const enhancedApiService = new EnhancedApiService();
export { enhancedApiService };
