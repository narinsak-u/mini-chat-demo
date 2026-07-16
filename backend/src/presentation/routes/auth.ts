import { Router } from 'express';
import type { AuthController } from '../controllers/auth-controller.js';

/** POST /auth/register, /auth/login, /auth/refresh — no authentication required. */
export function createAuthRoutes(controller: AuthController) {
  const router = Router();
  router.post('/register', controller.registerHandler);
  router.post('/login', controller.loginHandler);
  router.post('/refresh', controller.refreshHandler);
  return router;
}
