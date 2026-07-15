import express from 'express';
import { env } from './config/env.js';
import { db } from './infrastructure/database/connection.js';
import { DrizzleUserRepository } from './infrastructure/repositories/drizzle-user-repo.js';
import { JwtAuthService } from './infrastructure/auth/jwt-auth.js';
import { AuthController } from './presentation/controllers/auth-controller.js';
import { createAuthRoutes } from './presentation/routes/auth.js';
import { errorHandler } from './presentation/middlewares/error-handler.js';

const app = express();
app.use(express.json());

// Health
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Auth
const userRepo = new DrizzleUserRepository(db);
const authService = new JwtAuthService(env.JWT_SECRET);
const authController = new AuthController(userRepo, authService);
const authRouter = createAuthRoutes(authController);
app.use('/auth', authRouter);

// Error handler (must be last)
app.use(errorHandler);

app.listen(env.PORT, () => {
  console.log(`Server running on port ${env.PORT}`);
});
