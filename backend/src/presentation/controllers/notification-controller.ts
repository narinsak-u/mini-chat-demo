import type { Request, Response, NextFunction } from 'express';
import type { NotificationRepository } from '../../domain/repositories/notification-repository.js';

/** Create notification handler functions. */
export function createNotificationController(notificationRepo: NotificationRepository) {
  return {
    listHandler: async (req: Request, res: Response, next: NextFunction) => {
      try {
        const notifications = await notificationRepo.findByUserId((req as any).userId);
        res.json(notifications);
      } catch (err) { next(err); }
    },

    markReadHandler: async (req: Request, res: Response, next: NextFunction) => {
      try {
        await notificationRepo.markAsRead(req.params.id as string);
        res.json({ message: 'Notification marked as read' });
      } catch (err) { next(err); }
    },
  };
}
