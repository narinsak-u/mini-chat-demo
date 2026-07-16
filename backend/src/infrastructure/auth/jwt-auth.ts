import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import type { AuthService, AuthTokens } from '../../application/interfaces/auth-service.js';
import { env } from '../../config/env.js';

/**
 * Create a JWT + bcrypt AuthService.
 * - Passwords hashed with bcrypt (12 salt rounds)
 * - Access tokens: short-lived (15 min)
 * - Refresh tokens: long-lived (7 days)
 */
export function createJwtAuthService(secret: string): AuthService {
  return {
    async hashPassword(password: string): Promise<string> {
      return bcrypt.hash(password, 12);
    },

    async verifyPassword(password: string, hash: string): Promise<boolean> {
      return bcrypt.compare(password, hash);
    },

    generateTokens(userId: string): AuthTokens {
      return {
        accessToken: jwt.sign({ userId }, secret, { expiresIn: env.JWT_ACCESS_EXPIRES_IN as any }),
        refreshToken: jwt.sign({ userId }, secret, { expiresIn: env.JWT_REFRESH_EXPIRES_IN as any }),
      };
    },

    verifyToken(token: string): { userId: string } | null {
      try {
        return jwt.verify(token, secret) as { userId: string };
      } catch {
        return null;
      }
    },
  };
}
