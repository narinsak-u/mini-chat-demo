import { Router } from 'express';
import type { Request, Response, NextFunction } from 'express';

/** GET/POST /rooms, GET /rooms/:id, POST /rooms/:id/join, POST /rooms/:id/leave — all require auth. */
export function createRoomRoutes(handlers: {
  listHandler: (req: Request, res: Response, next: NextFunction) => Promise<void>;
  createHandler: (req: Request, res: Response, next: NextFunction) => Promise<void>;
  getByIdHandler: (req: Request, res: Response, next: NextFunction) => Promise<void>;
  joinHandler: (req: Request, res: Response, next: NextFunction) => Promise<void>;
  leaveHandler: (req: Request, res: Response, next: NextFunction) => Promise<void>;
}) {
  const router = Router();
  router.get('/', handlers.listHandler);
  router.post('/', handlers.createHandler);
  router.get('/:id', handlers.getByIdHandler);
  router.post('/:id/join', handlers.joinHandler);
  router.post('/:id/leave', handlers.leaveHandler);
  return router;
}
