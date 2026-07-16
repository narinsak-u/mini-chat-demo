import type { Request, Response, NextFunction } from 'express';
import { registerUser } from '../../application/usecases/auth/register.js';
import { loginUser } from '../../application/usecases/auth/login.js';
import { refreshTokens } from '../../application/usecases/auth/refresh-token.js';
import { validateRegister, validateLogin } from '../validators/auth.js';
import type { AuthService } from '../../application/interfaces/auth-service.js';
import type { UserRepository } from '../../domain/repositories/user-repository.js';

/**
 * Create auth handler functions.
 * Routes validation → use case execution → JSON response.
 * Errors are passed to the error handler middleware via `next(err)`.
 */
export function createAuthController(userRepo: UserRepository, authService: AuthService) {
  return {
    registerHandler: async (req: Request, res: Response, next: NextFunction) => {
      try {
        validateRegister(req.body);
        const result = await registerUser(userRepo, authService, req.body);
        res.status(201).json(result);
      } catch (err) { next(err); }
    },

    loginHandler: async (req: Request, res: Response, next: NextFunction) => {
      try {
        validateLogin(req.body);
        const result = await loginUser(userRepo, authService, req.body);
        res.json(result);
      } catch (err) { next(err); }
    },

    refreshHandler: async (req: Request, res: Response, next: NextFunction) => {
      try {
        const { refreshToken } = req.body;
        if (!refreshToken) { res.status(400).json({ error: 'Refresh token required' }); return; }
        const result = refreshTokens(authService, refreshToken);
        res.json(result);
      } catch (err) { next(err); }
    },
  };
}
