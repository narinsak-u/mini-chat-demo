import type { UserRepository } from '../../../domain/repositories/user-repository.js';
import type { AuthService } from '../../interfaces/auth-service.js';
import type { LoginDTO, AuthResponse } from '../../dtos/auth.js';
import { UnauthorizedError } from '../../../shared/errors.js';

/**
 * Authenticate a user by email and password.
 * Uses constant-time comparison to prevent timing attacks.
 * Returns the same error message regardless of whether the email or password is wrong
 * (prevents user enumeration).
 */
export class LoginUseCase {
  constructor(
    private userRepo: UserRepository,
    private authService: AuthService,
  ) {}

  async execute(dto: LoginDTO): Promise<AuthResponse> {
    // Look up user by email — same error regardless of existence prevents enumeration
    const user = await this.userRepo.findByEmail(dto.email);
    if (!user) throw new UnauthorizedError('Invalid email or password');

    // Verify password against stored bcrypt hash
    const valid = await this.authService.verifyPassword(dto.password, user.passwordHash);
    if (!valid) throw new UnauthorizedError('Invalid email or password');

    // Generate fresh token pair
    const tokens = this.authService.generateTokens(user.id);
    return {
      user: { id: user.id, username: user.username, email: user.email, avatar: user.avatar },
      ...tokens,
    };
  }
}
