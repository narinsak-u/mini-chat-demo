import { Router } from 'express';
import type { NotificationController } from '../controllers/notification-controller.js';

export function createNotificationRoutes(controller: NotificationController) {
  const router = Router();
  router.get('/', controller.listHandler);
  router.patch('/:id/read', controller.markReadHandler);
  return router;
}
