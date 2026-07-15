export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthService {
  hashPassword(password: string): Promise<string>;
  verifyPassword(password: string, hash: string): Promise<boolean>;
  generateTokens(userId: string): AuthTokens;
  verifyToken(token: string): { userId: string } | null;
}
