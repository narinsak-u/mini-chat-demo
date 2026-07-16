import type { User } from '../entities/user.js';

/**
 * Repository interface for User persistence.
 * Implemented by infrastructure adapters (e.g. DrizzleUserRepository).
 * Domain and application layers depend on this interface, never on concrete implementations.
 */
export interface UserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findByUsername(username: string): Promise<User | null>;
  create(data: { username: string; email: string; passwordHash: string }): Promise<User>;
}
