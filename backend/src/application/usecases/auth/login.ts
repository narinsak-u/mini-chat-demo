import type { UserRepository } from '../../../domain/repositories/user-repository.js';
import type { AuthService } from '../../interfaces/auth-service.js';
import type { LoginDTO, AuthResponse } from '../../dtos/auth.js';
import { UnauthorizedError } from '../../../shared/errors.js';

export class LoginUseCase {
  constructor(
    private userRepo: UserRepository,
    private authService: AuthService,
  ) {}

  async execute(dto: LoginDTO): Promise<AuthResponse> {
    const user = await this.userRepo.findByEmail(dto.email);
    if (!user) throw new UnauthorizedError('Invalid email or password');

    const valid = await this.authService.verifyPassword(dto.password, user.passwordHash);
    if (!valid) throw new UnauthorizedError('Invalid email or password');

    const tokens = this.authService.generateTokens(user.id);
    return {
      user: { id: user.id, username: user.username, email: user.email, avatar: user.avatar },
      ...tokens,
    };
  }
}
