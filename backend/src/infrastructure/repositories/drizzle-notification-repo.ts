import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import type { NotificationRepository } from '../../domain/repositories/notification-repository.js';
import type { Notification } from '../../domain/entities/notification.js';
import { notifications } from '../database/schema.js';
import { eq } from 'drizzle-orm';

/** Drizzle (PostgreSQL) implementation of NotificationRepository. */
export class DrizzleNotificationRepository implements NotificationRepository {
  constructor(private db: PostgresJsDatabase<any>) {}

  async findByUserId(userId: string): Promise<Notification[]> {
    return this.db.select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(notifications.createdAt) as Promise<Notification[]>;
  }

  async create(data: { userId: string; type: string; message: string }): Promise<Notification> {
    const result = await this.db.insert(notifications).values(data).returning();
    return result[0] as Notification;
  }

  async markAsRead(id: string): Promise<void> {
    await this.db.update(notifications).set({ read: true }).where(eq(notifications.id, id));
  }
}
