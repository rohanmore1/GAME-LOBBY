import type { AuthRequest, AuthResponse } from '../types/auth';

class AuthService {
  private baseURL = 'https://casino.api.progames.bet/api/v1';

  async casinoLogin(authData: AuthRequest): Promise<AuthResponse> {
    try {

      const response = await fetch(`${this.baseURL}/auth/casinoLogin`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(authData),
      });


      if (!response.ok) {
        const errorText = await response.text();
        console.error('Casino login failed:', response.status, errorText);

        // Check for specific error messages that should show error page
        if (response.status === 500 ||
          errorText.includes('500 Internal Server Error') ||
          errorText.includes('Invalid Provider Id')) {
          throw new Error('SHOW_ERROR_PAGE');
        }

        throw new Error(`Authentication failed: ${response.status} - ${errorText}`);
      }

      const data: AuthResponse = await response.json();
      return data;
    } catch (error) {
      console.error('Authentication error:', error);
      throw error;
    }
  }

  // Extract token and providerId from URL path
  extractAuthFromURL(): { token: string; providerId: string } | null {
    const path = window.location.pathname;
    const pathParts = path.split('/').filter(part => part.length > 0);
    // Expected format: /token/providerId or /token/providerId/helix or /token/providerId/01
    if (pathParts.length >= 2) {
      const token = pathParts[0];
      const providerId = pathParts[1];

      if (token && providerId) {
        return { token, providerId };
      }
    }
    // Handle case where only token is provided (single path part)
    if (pathParts.length === 1) {
      const token = pathParts[0];
      // For single token URLs, use a default providerId that will make API call
      return { token, providerId: 'KheloGame' };
    }

    return null;
  }
}

export default new AuthService();
