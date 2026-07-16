import type { Notification } from '../entities/notification.js';

/** Repository interface for Notification persistence. */
export interface NotificationRepository {
  findByUserId(userId: string): Promise<Notification[]>;
  create(data: { userId: string; type: string; message: string }): Promise<Notification>;
  markAsRead(id: string): Promise<void>;
}
