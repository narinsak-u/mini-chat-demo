import type { AuthService } from '../../interfaces/auth-service.js';
import { UnauthorizedError } from '../../../shared/errors.js';

/**
 * Exchange a valid refresh token for a new access + refresh token pair.
 * This allows users to stay logged in without re-entering credentials.
 */
export class RefreshTokenUseCase {
  constructor(private authService: AuthService) {}

  execute(refreshToken: string) {
    // Verify the refresh token — if expired/invalid, user must login again
    const payload = this.authService.verifyToken(refreshToken);
    if (!payload) throw new UnauthorizedError('Invalid or expired refresh token');
    // Issue a fresh token pair (rotates both tokens)
    return this.authService.generateTokens(payload.userId);
  }
}
