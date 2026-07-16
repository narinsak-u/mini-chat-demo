import type { Request, Response, NextFunction } from 'express';
import type { NotificationRepository } from '../../domain/repositories/notification-repository.js';

/** Controller for listing and acknowledging user notifications. */
export class NotificationController {
  constructor(private notificationRepo: NotificationRepository) {}

  listHandler = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const notifications = await this.notificationRepo.findByUserId((req as any).userId);
      res.json(notifications);
    } catch (err) { next(err); }
  };

  markReadHandler = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.notificationRepo.markAsRead(req.params.id as string);
      res.json({ message: 'Notification marked as read' });
    } catch (err) { next(err); }
  };
}
