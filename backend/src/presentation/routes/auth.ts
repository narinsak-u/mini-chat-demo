import { Router } from 'express';
import type { Request, Response, NextFunction } from 'express';

/** POST /auth/register, /auth/login, /auth/refresh — no authentication required. */
export function createAuthRoutes(handlers: {
  registerHandler: (req: Request, res: Response, next: NextFunction) => Promise<void>;
  loginHandler: (req: Request, res: Response, next: NextFunction) => Promise<void>;
  refreshHandler: (req: Request, res: Response, next: NextFunction) => Promise<void>;
}) {
  const router = Router();
  router.post('/register', handlers.registerHandler);
  router.post('/login', handlers.loginHandler);
  router.post('/refresh', handlers.refreshHandler);
  return router;
}
