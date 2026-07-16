/** JWT token pair returned on login/register/refresh. */
export interface AuthTokens {
  /** Short-lived token (15 min default) for API access. */
  accessToken: string;
  /** Long-lived token (7 days default) for obtaining new access tokens. */
  refreshToken: string;
}

/**
 * Authentication service interface.
 * Encapsulates password hashing and JWT token management.
 * Implemented by JwtAuthService in the infrastructure layer.
 */
export interface AuthService {
  /** Hash a plaintext password using bcrypt. */
  hashPassword(password: string): Promise<string>;
  /** Compare a plaintext password against a stored hash. */
  verifyPassword(password: string, hash: string): Promise<boolean>;
  /** Generate access + refresh token pair for a user. */
  generateTokens(userId: string): AuthTokens;
  /** Verify a token and return the payload, or null if invalid/expired. */
  verifyToken(token: string): { userId: string } | null;
}
