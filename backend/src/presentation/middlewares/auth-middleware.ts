import type { Request, Response, NextFunction } from 'express';
import type { AuthService } from '../../application/interfaces/auth-service.js';

/**
 * Express middleware that validates JWT Bearer tokens.
 * On success, sets `req.userId` for downstream handlers.
 * On failure, returns 401 JSON error.
 */
export function createAuthMiddleware(authService: AuthService) {
  return (req: Request, res: Response, next: NextFunction) => {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Missing authorization header' });
      return;
    }
    const token = header.slice(7);
    const payload = authService.verifyToken(token);
    if (!payload) {
      res.status(401).json({ error: 'Invalid or expired token' });
      return;
    }
    (req as any).userId = payload.userId;
    next();
  };
}
