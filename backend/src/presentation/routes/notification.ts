import { Router } from 'express';
import type { NotificationController } from '../controllers/notification-controller.js';

/** GET /notifications, PATCH /notifications/:id/read — all require auth. */
export function createNotificationRoutes(controller: NotificationController) {
  const router = Router();
  router.get('/', controller.listHandler);
  router.patch('/:id/read', controller.markReadHandler);
  return router;
}
