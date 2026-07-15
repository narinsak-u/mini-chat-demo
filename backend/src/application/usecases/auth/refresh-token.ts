import type { AuthService } from '../../interfaces/auth-service.js';
import { UnauthorizedError } from '../../../shared/errors.js';

export class RefreshTokenUseCase {
  constructor(private authService: AuthService) {}

  execute(refreshToken: string) {
    const payload = this.authService.verifyToken(refreshToken);
    if (!payload) throw new UnauthorizedError('Invalid or expired refresh token');
    return this.authService.generateTokens(payload.userId);
  }
}
