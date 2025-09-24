export interface AuthRequest {
  token: string;
  providerId: string;
}

export interface AuthResponse {
  displayName: string;
  providerId: string;
  userId: string;
  balance: number;
  exposure: number;
  errorCode: number;
  message: string;
  token: string;
  myToken: string;
}
