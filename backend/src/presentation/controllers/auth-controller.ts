import type { Request, Response, NextFunction } from 'express';
import { RegisterUseCase } from '../../application/usecases/auth/register.js';
import { LoginUseCase } from '../../application/usecases/auth/login.js';
import { RefreshTokenUseCase } from '../../application/usecases/auth/refresh-token.js';
import { validateRegister, validateLogin } from '../validators/auth.js';
import type { AuthService } from '../../application/interfaces/auth-service.js';
import type { UserRepository } from '../../domain/repositories/user-repository.js';

/**
 * Auth controller — handles registration, login, and token refresh.
 * Routes validation → use case execution → JSON response.
 * Errors are passed to the error handler middleware via `next(err)`.
 */
export class AuthController {
  private register: RegisterUseCase;
  private login: LoginUseCase;
  private refresh: RefreshTokenUseCase;

  constructor(userRepo: UserRepository, authService: AuthService) {
    this.register = new RegisterUseCase(userRepo, authService);
    this.login = new LoginUseCase(userRepo, authService);
    this.refresh = new RefreshTokenUseCase(authService);
  }

  registerHandler = async (req: Request, res: Response, next: NextFunction) => {
    try {
      validateRegister(req.body);
      const result = await this.register.execute(req.body);
      res.status(201).json(result);
    } catch (err) { next(err); }
  };

  loginHandler = async (req: Request, res: Response, next: NextFunction) => {
    try {
      validateLogin(req.body);
      const result = await this.login.execute(req.body);
      res.json(result);
    } catch (err) { next(err); }
  };

  refreshHandler = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { refreshToken } = req.body;
      if (!refreshToken) { res.status(400).json({ error: 'Refresh token required' }); return; }
      const result = this.refresh.execute(refreshToken);
      res.json(result);
    } catch (err) { next(err); }
  };
}
