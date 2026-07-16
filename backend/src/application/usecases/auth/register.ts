import type { UserRepository } from '../../../domain/repositories/user-repository.js';
import type { AuthService } from '../../interfaces/auth-service.js';
import type { RegisterDTO, AuthResponse } from '../../dtos/auth.js';
import { ValidationError } from '../../../shared/errors.js';

/**
 * Register a new user account.
 * Validates uniqueness of email and username, hashes the password, creates the user,
 * and returns an auth token pair so the user is immediately logged in.
 */
export async function registerUser(
  userRepo: UserRepository,
  authService: AuthService,
  dto: RegisterDTO,
): Promise<AuthResponse> {
  // Check for existing account with same email
  const existing = await userRepo.findByEmail(dto.email);
  if (existing) throw new ValidationError('Email already in use');

  // Check for existing username
  const existingUsername = await userRepo.findByUsername(dto.username);
  if (existingUsername) throw new ValidationError('Username already taken');

  // Hash password before storing (never store plaintext)
  const passwordHash = await authService.hashPassword(dto.password);
  const user = await userRepo.create({
    username: dto.username,
    email: dto.email,
    passwordHash,
  });

  // Generate JWT tokens so the user doesn't need to login after registering
  const tokens = authService.generateTokens(user.id);
  return {
    user: { id: user.id, username: user.username, email: user.email, avatar: user.avatar },
    ...tokens,
  };
}
