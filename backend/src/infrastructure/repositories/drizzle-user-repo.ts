import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import type { UserRepository } from '../../domain/repositories/user-repository.js';
import type { User } from '../../domain/entities/user.js';
import { users } from '../database/schema.js';
import { eq } from 'drizzle-orm';

/** Drizzle (PostgreSQL) implementation of UserRepository. */
export class DrizzleUserRepository implements UserRepository {
  constructor(private db: PostgresJsDatabase<any>) {}

  async findById(id: string): Promise<User | null> {
    const result = await this.db.select().from(users).where(eq(users.id, id));
    return result[0] || null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const result = await this.db.select().from(users).where(eq(users.email, email));
    return result[0] || null;
  }

  async findByUsername(username: string): Promise<User | null> {
    const result = await this.db.select().from(users).where(eq(users.username, username));
    return result[0] || null;
  }

  async create(data: { username: string; email: string; passwordHash: string }): Promise<User> {
    const result = await this.db.insert(users).values(data).returning();
    return result[0];
  }
}
