import type { UserRepository } from '../../../domain/repositories/user-repository.js';
import type { AuthService } from '../../interfaces/auth-service.js';
import type { RegisterDTO, AuthResponse } from '../../dtos/auth.js';
import { ValidationError } from '../../../shared/errors.js';

export class RegisterUseCase {
  constructor(
    private userRepo: UserRepository,
    private authService: AuthService,
  ) {}

  async execute(dto: RegisterDTO): Promise<AuthResponse> {
    const existing = await this.userRepo.findByEmail(dto.email);
    if (existing) throw new ValidationError('Email already in use');

    const existingUsername = await this.userRepo.findByUsername(dto.username);
    if (existingUsername) throw new ValidationError('Username already taken');

    const passwordHash = await this.authService.hashPassword(dto.password);
    const user = await this.userRepo.create({
      username: dto.username,
      email: dto.email,
      passwordHash,
    });

    const tokens = this.authService.generateTokens(user.id);
    return {
      user: { id: user.id, username: user.username, email: user.email, avatar: user.avatar },
      ...tokens,
    };
  }
}
