import { Router } from 'express';
import type { Request, Response, NextFunction } from 'express';

/** GET /notifications, PATCH /notifications/:id/read — all require auth. */
export function createNotificationRoutes(handlers: {
  listHandler: (req: Request, res: Response, next: NextFunction) => Promise<void>;
  markReadHandler: (req: Request, res: Response, next: NextFunction) => Promise<void>;
}) {
  const router = Router();
  router.get('/', handlers.listHandler);
  router.patch('/:id/read', handlers.markReadHandler);
  return router;
}
