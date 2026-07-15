import express from 'express';
import { createServer } from 'http';
import { env } from './config/env.js';
import { db } from './infrastructure/database/connection.js';
import { DrizzleUserRepository } from './infrastructure/repositories/drizzle-user-repo.js';
import { DrizzleRoomRepository } from './infrastructure/repositories/drizzle-room-repo.js';
import { DrizzleMessageRepository } from './infrastructure/repositories/drizzle-message-repo.js';
import { JwtAuthService } from './infrastructure/auth/jwt-auth.js';
import { AuthController } from './presentation/controllers/auth-controller.js';
import { createAuthRoutes } from './presentation/routes/auth.js';
import { RoomController } from './presentation/controllers/room-controller.js';
import { createRoomRoutes } from './presentation/routes/room.js';
import { createAuthMiddleware } from './presentation/middlewares/auth-middleware.js';
import { errorHandler } from './presentation/middlewares/error-handler.js';
import { GetMessagesUseCase } from './application/usecases/message/get-messages.js';
import { SocketGateway } from './infrastructure/socket/gateway.js';
import { RedisCacheService } from './infrastructure/redis/redis-cache.js';
import { RabbitPublisher } from './infrastructure/rabbitmq/publisher.js';
import { getRabbitChannel } from './infrastructure/rabbitmq/connection.js';

const app = express();
const httpServer = createServer(app);
app.use(express.json());

// Health
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Dependencies
const userRepo = new DrizzleUserRepository(db);
const roomRepo = new DrizzleRoomRepository(db);
const messageRepo = new DrizzleMessageRepository(db);
const authService = new JwtAuthService(env.JWT_SECRET);

// Socket.io + infrastructure
const cache = new RedisCacheService();
const publisher = new RabbitPublisher();
const socketGateway = new SocketGateway(httpServer, authService, cache, publisher);

// Auth routes
const authController = new AuthController(userRepo, authService);
app.use('/auth', createAuthRoutes(authController));

// Protected routes
const authMiddleware = createAuthMiddleware(authService);
const roomController = new RoomController(roomRepo);
app.use('/rooms', authMiddleware, createRoomRoutes(roomController));

// Messages route
app.get('/rooms/:id/messages', authMiddleware, async (req, res, next) => {
  try {
    const useCase = new GetMessagesUseCase(messageRepo);
    const messages = await useCase.execute(req.params.id as string);
    res.json(messages);
  } catch (err) { next(err); }
});

// Error handler (must be last)
app.use(errorHandler);

httpServer.listen(env.PORT, () => {
  console.log(`Server running on port ${env.PORT}`);
});
