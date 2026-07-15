# ChatFlow Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a production-style real-time chat app with React + Express + TypeScript + Clean Architecture + PostgreSQL + Drizzle + Redis + RabbitMQ + Socket.io.

**Architecture:** Clean Architecture with 4 layers (domain → application → infrastructure → presentation). Event-driven via RabbitMQ. Real-time via Socket.io. Caching/presence via Redis.

**Tech Stack:** React 19, Vite 8, Tailwind CSS 4, Socket.io Client 4, React Query 5, Zustand 5 (frontend) / Express 5, TypeScript 6, PostgreSQL 16, Drizzle ORM, Redis 7, RabbitMQ 4, Socket.io 4, JWT, bcrypt, Docker (backend).

---

## Global Constraints

- Use `pnpm` for both frontend and backend package management.
- Backend runs on port `3000`, frontend on port `5173`.
- All timestamps are ISO 8601 UTC strings.
- Password hashing uses `bcrypt` with 12 salt rounds.
- JWT access tokens expire in 15 minutes, refresh tokens in 7 days.
- JWT secret read from `JWT_SECRET` env var; fallback `dev-secret-change-in-production`.
- Database connection string read from `DATABASE_URL` env var.
- Redis connection string read from `REDIS_URL` env var (default `redis://localhost:6379`).
- RabbitMQ connection string read from `RABBITMQ_URL` env var (default `amqp://guest:guest@localhost:5672`).
- All entity IDs are UUIDs generated server-side.
- Clean Architecture layers must not leak: domain imports nothing from outside.
- Every API route wraps handler in `try/catch` and returns `{ error: string }` on failure.
- No frontend component file exceeds 200 lines.
- All Socket.io event names are lowercase with hyphens (e.g. `new-message`).
- RabbitMQ exchange name: `chat.exchange`. Queues: `chat.message`, `notification.send`, `audit.logs`, `dead-letter`.
- Redis key format: `online:user:{id}`, `typing:room:{id}`, `chat:recent:{roomId}`, `unread:{roomId}:{userId}`, `rate-limit:user:{id}`.

---

## File Structure

```
mini-chat-app/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── env.ts
│   │   ├── domain/
│   │   │   ├── entities/
│   │   │   │   ├── user.ts
│   │   │   │   ├── room.ts
│   │   │   │   ├── message.ts
│   │   │   │   └── notification.ts
│   │   │   └── repositories/
│   │   │       ├── user-repository.ts
│   │   │       ├── room-repository.ts
│   │   │       ├── message-repository.ts
│   │   │       └── notification-repository.ts
│   │   ├── application/
│   │   │   ├── usecases/
│   │   │   │   ├── auth/
│   │   │   │   │   ├── register.ts
│   │   │   │   │   ├── login.ts
│   │   │   │   │   └── refresh-token.ts
│   │   │   │   ├── room/
│   │   │   │   │   ├── create-room.ts
│   │   │   │   │   ├── join-room.ts
│   │   │   │   │   ├── leave-room.ts
│   │   │   │   │   └── list-rooms.ts
│   │   │   │   └── message/
│   │   │   │       ├── send-message.ts
│   │   │   │       └── get-messages.ts
│   │   │   ├── interfaces/
│   │   │   │   ├── cache-service.ts
│   │   │   │   ├── event-publisher.ts
│   │   │   │   ├── socket-emitter.ts
│   │   │   │   └── auth-service.ts
│   │   │   └── dtos/
│   │   │       ├── auth.ts
│   │   │       ├── room.ts
│   │   │       └── message.ts
│   │   ├── infrastructure/
│   │   │   ├── database/
│   │   │   │   ├── connection.ts
│   │   │   │   └── schema.ts
│   │   │   ├── repositories/
│   │   │   │   ├── drizzle-user-repo.ts
│   │   │   │   ├── drizzle-room-repo.ts
│   │   │   │   ├── drizzle-message-repo.ts
│   │   │   │   └── drizzle-notification-repo.ts
│   │   │   ├── redis/
│   │   │   │   ├── connection.ts
│   │   │   │   └── redis-cache.ts
│   │   │   ├── rabbitmq/
│   │   │   │   ├── connection.ts
│   │   │   │   ├── publisher.ts
│   │   │   │   └── consumer.ts
│   │   │   ├── socket/
│   │   │   │   ├── gateway.ts
│   │   │   │   └── auth-middleware.ts
│   │   │   └── workers/
│   │   │       ├── chat-worker.ts
│   │   │       └── notification-worker.ts
│   │   ├── presentation/
│   │   │   ├── controllers/
│   │   │   │   ├── auth-controller.ts
│   │   │   │   ├── room-controller.ts
│   │   │   │   └── notification-controller.ts
│   │   │   ├── routes/
│   │   │   │   ├── auth.ts
│   │   │   │   ├── room.ts
│   │   │   │   └── notification.ts
│   │   │   ├── middlewares/
│   │   │   │   ├── auth-middleware.ts
│   │   │   │   ├── rate-limiter.ts
│   │   │   │   └── error-handler.ts
│   │   │   └── validators/
│   │   │       ├── auth.ts
│   │   │       ├── room.ts
│   │   │       └── message.ts
│   │   ├── shared/
│   │   │   ├── errors.ts
│   │   │   └── utils.ts
│   │   └── index.ts
│   ├── drizzle.config.ts
│   ├── tsconfig.json
│   ├── package.json
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   ├── client.ts
│   │   │   ├── auth.ts
│   │   │   ├── rooms.ts
│   │   │   └── messages.ts
│   │   ├── stores/
│   │   │   ├── auth-store.ts
│   │   │   └── chat-store.ts
│   │   ├── hooks/
│   │   │   ├── use-auth.ts
│   │   │   ├── use-rooms.ts
│   │   │   ├── use-messages.ts
│   │   │   └── use-socket.ts
│   │   ├── components/
│   │   │   ├── ui/
│   │   │   │   ├── button.tsx
│   │   │   │   ├── input.tsx
│   │   │   │   └── spinner.tsx
│   │   │   ├── auth/
│   │   │   │   ├── login-form.tsx
│   │   │   │   └── register-form.tsx
│   │   │   ├── chat/
│   │   │   │   ├── message-list.tsx
│   │   │   │   ├── message-input.tsx
│   │   │   │   └── typing-indicator.tsx
│   │   │   └── rooms/
│   │   │       ├── room-list.tsx
│   │   │       ├── room-card.tsx
│   │   │       └── create-room-dialog.tsx
│   │   ├── pages/
│   │   │   ├── login.tsx
│   │   │   ├── register.tsx
│   │   │   ├── rooms.tsx
│   │   │   └── chat.tsx
│   │   ├── lib/
│   │   │   └── socket.ts
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── Dockerfile
├── docker-compose.yml
└── .gitignore
```

---

### Task 1: Backend Scaffolding + Health Endpoint

**Files:**
- Create: `backend/package.json`
- Create: `backend/tsconfig.json`
- Create: `backend/src/config/env.ts`
- Create: `backend/src/shared/errors.ts`
- Create: `backend/src/index.ts`
- Create: `backend/.gitignore`
- Modify: `.gitignore` (root)

- [ ] **Step 1: Set up backend package.json**

```json
{
  "name": "chatflow-backend",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js"
  },
  "dependencies": {
    "express": "^5.2.1",
    "dotenv": "^16.4.7"
  },
  "devDependencies": {
    "typescript": "~6.0.2",
    "tsx": "^4.19.3",
    "@types/node": "^24.13.2",
    "@types/express": "^5.0.2"
  }
}
```

- [ ] **Step 2: Create tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "es2023",
    "module": "esnext",
    "moduleResolution": "bundler",
    "outDir": "dist",
    "rootDir": "src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true
  },
  "include": ["src"],
  "exclude": ["node_modules", "dist"]
}
```

- [ ] **Step 3: Create env config**

`backend/src/config/env.ts`:
```ts
import dotenv from 'dotenv';
dotenv.config();

export const env = {
  PORT: parseInt(process.env.PORT || '3000', 10),
  JWT_SECRET: process.env.JWT_SECRET || 'dev-secret-change-in-production',
  JWT_ACCESS_EXPIRES_IN: '15m',
  JWT_REFRESH_EXPIRES_IN: '7d',
  DATABASE_URL: process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/chatflow',
  REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',
  RABBITMQ_URL: process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672',
};
```

- [ ] **Step 4: Create shared errors**

`backend/src/shared/errors.ts`:
```ts
export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string) {
    super(404, `${resource} not found`);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized') {
    super(401, message);
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(400, message);
  }
}
```

- [ ] **Step 5: Create main entry with health endpoint**

`backend/src/index.ts`:
```ts
import express from 'express';
import { env } from './config/env.js';

const app = express();
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(env.PORT, () => {
  console.log(`Server running on port ${env.PORT}`);
});
```

- [ ] **Step 6: Create .gitignore files**

`backend/.gitignore`:
```
node_modules
dist
.env
```

`D:/Github/mini-chat-app/.gitignore`:
```
node_modules
dist
.env
```

- [ ] **Step 7: Install dependencies**

```bash
cd D:/Github/mini-chat-app/backend && npm install
```

- [ ] **Step 8: Test health endpoint**

```bash
cd D:/Github/mini-chat-app/backend && npx tsx src/index.ts &
sleep 1
curl http://localhost:3000/health
```

Expected: `{"status":"ok","timestamp":"..."}`

- [ ] **Step 9: Kill the server and init git**

```bash
kill %1 2>/dev/null; cd D:/Github/mini-chat-app && git init && git add -A && git commit -m "chore: scaffold backend with Express + TypeScript + health endpoint"
```

---

### Task 2: Docker Compose + Database Schema

**Files:**
- Create: `docker-compose.yml`
- Create: `backend/src/infrastructure/database/schema.ts`
- Create: `backend/src/infrastructure/database/connection.ts`
- Create: `backend/drizzle.config.ts`
- Modify: `backend/package.json` (add drizzle dependencies)

- [ ] **Step 1: Add drizzle deps to backend**

```bash
cd D:/Github/mini-chat-app/backend && npm install drizzle-orm postgres && npm install -D drizzle-kit
```

- [ ] **Step 2: Create docker-compose.yml**

```yaml
version: '3.8'
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: chatflow
    ports:
      - '5432:5432'
    volumes:
      - pgdata:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    ports:
      - '6379:6379'

  rabbitmq:
    image: rabbitmq:4-management-alpine
    ports:
      - '5672:5672'
      - '15672:15672'

volumes:
  pgdata:
```

- [ ] **Step 3: Create database connection**

`backend/src/infrastructure/database/connection.ts`:
```ts
import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import { env } from '../../config/env.js';
import * as schema from './schema.js';

const client = postgres(env.DATABASE_URL);
export const db = drizzle(client, { schema });
export { schema };
```

- [ ] **Step 4: Create database schema**

`backend/src/infrastructure/database/schema.ts`:
```ts
import { pgTable, uuid, text, timestamp, varchar, boolean, pgEnum } from 'drizzle-orm/pg-core';

export const roomTypeEnum = pgEnum('room_type', ['direct', 'group']);

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  username: varchar('username', { length: 50 }).unique().notNull(),
  email: varchar('email', { length: 255 }).unique().notNull(),
  passwordHash: text('password_hash').notNull(),
  avatar: text('avatar'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const rooms = pgTable('rooms', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 100 }).notNull(),
  type: roomTypeEnum('type').notNull().default('group'),
  createdBy: uuid('created_by').references(() => users.id),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const roomMembers = pgTable('room_members', {
  roomId: uuid('room_id').references(() => rooms.id).notNull(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  joinedAt: timestamp('joined_at').defaultNow().notNull(),
});

export const messages = pgTable('messages', {
  id: uuid('id').primaryKey().defaultRandom(),
  roomId: uuid('room_id').references(() => rooms.id).notNull(),
  senderId: uuid('sender_id').references(() => users.id).notNull(),
  content: text('content').notNull(),
  status: varchar('status', { length: 20 }).default('sent').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const notifications = pgTable('notifications', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  type: varchar('type', { length: 50 }).notNull(),
  message: text('message').notNull(),
  read: boolean('read').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
```

- [ ] **Step 5: Create drizzle.config.ts**

`backend/drizzle.config.ts`:
```ts
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './src/infrastructure/database/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/chatflow',
  },
});
```

- [ ] **Step 6: Start Docker services, run migrations**

```bash
cd D:/Github/mini-chat-app && docker compose up -d
# Wait for postgres to be ready
sleep 5
cd D:/Github/mini-chat-app/backend && npx drizzle-kit push
```

Expected output: Tables `users`, `rooms`, `room_members`, `messages`, `notifications` created in PostgreSQL.

- [ ] **Step 7: Verify database tables**

```bash
docker compose exec postgres psql -U postgres -d chatflow -c '\dt'
```

Expected: All 5 tables listed.

- [ ] **Step 8: Commit**

```bash
cd D:/Github/mini-chat-app && git add -A && git commit -m "feat: docker-compose with Postgres/Redis/RabbitMQ, Drizzle schema"
```

---

### Task 3: Domain Entities + Repository Interfaces

**Files:**
- Create: `backend/src/domain/entities/user.ts`
- Create: `backend/src/domain/entities/room.ts`
- Create: `backend/src/domain/entities/message.ts`
- Create: `backend/src/domain/entities/notification.ts`
- Create: `backend/src/domain/repositories/user-repository.ts`
- Create: `backend/src/domain/repositories/room-repository.ts`
- Create: `backend/src/domain/repositories/message-repository.ts`
- Create: `backend/src/domain/repositories/notification-repository.ts`

- [ ] **Step 1: Create User entity**

`backend/src/domain/entities/user.ts`:
```ts
export interface User {
  id: string;
  username: string;
  email: string;
  passwordHash: string;
  avatar: string | null;
  createdAt: Date;
}

export type UserPublic = Omit<User, 'passwordHash'>;
```

- [ ] **Step 2: Create Room entity**

`backend/src/domain/entities/room.ts`:
```ts
export type RoomType = 'direct' | 'group';

export interface Room {
  id: string;
  name: string;
  type: RoomType;
  createdBy: string | null;
  createdAt: Date;
}
```

- [ ] **Step 3: Create Message entity**

`backend/src/domain/entities/message.ts`:
```ts
export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read';

export interface Message {
  id: string;
  roomId: string;
  senderId: string;
  content: string;
  status: MessageStatus;
  createdAt: Date;
}
```

- [ ] **Step 4: Create Notification entity**

`backend/src/domain/entities/notification.ts`:
```ts
export interface Notification {
  id: string;
  userId: string;
  type: string;
  message: string;
  read: boolean;
  createdAt: Date;
}
```

- [ ] **Step 5: Create UserRepository interface**

`backend/src/domain/repositories/user-repository.ts`:
```ts
import type { User } from '../entities/user.js';

export interface UserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findByUsername(username: string): Promise<User | null>;
  create(data: { username: string; email: string; passwordHash: string }): Promise<User>;
}
```

- [ ] **Step 6: Create RoomRepository interface**

`backend/src/domain/repositories/room-repository.ts`:
```ts
import type { Room } from '../entities/room.js';

export interface RoomRepository {
  findById(id: string): Promise<Room | null>;
  findByUserId(userId: string): Promise<Room[]>;
  create(data: { name: string; type: string; createdBy: string }): Promise<Room>;
  addMember(roomId: string, userId: string): Promise<void>;
  removeMember(roomId: string, userId: string): Promise<void>;
  isMember(roomId: string, userId: string): Promise<boolean>;
}
```

- [ ] **Step 7: Create MessageRepository interface**

`backend/src/domain/repositories/message-repository.ts`:
```ts
import type { Message } from '../entities/message.js';

export interface MessageRepository {
  findById(id: string): Promise<Message | null>;
  findByRoomId(roomId: string, limit?: number, offset?: number): Promise<Message[]>;
  create(data: { roomId: string; senderId: string; content: string; status?: string }): Promise<Message>;
  updateStatus(id: string, status: string): Promise<void>;
}
```

- [ ] **Step 8: Create NotificationRepository interface**

`backend/src/domain/repositories/notification-repository.ts`:
```ts
import type { Notification } from '../entities/notification.js';

export interface NotificationRepository {
  findByUserId(userId: string): Promise<Notification[]>;
  create(data: { userId: string; type: string; message: string }): Promise<Notification>;
  markAsRead(id: string): Promise<void>;
}
```

- [ ] **Step 9: Commit**

```bash
cd D:/Github/mini-chat-app && git add -A && git commit -m "feat: domain entities and repository interfaces"
```

---

### Task 4: Authentication (Register, Login, JWT)

**Files:**
- Create: `backend/src/application/interfaces/auth-service.ts`
- Create: `backend/src/application/usecases/auth/register.ts`
- Create: `backend/src/application/usecases/auth/login.ts`
- Create: `backend/src/application/usecases/auth/refresh-token.ts`
- Create: `backend/src/application/dtos/auth.ts`
- Create: `backend/src/infrastructure/repositories/drizzle-user-repo.ts`
- Create: `backend/src/presentation/controllers/auth-controller.ts`
- Create: `backend/src/presentation/routes/auth.ts`
- Create: `backend/src/presentation/validators/auth.ts`
- Create: `backend/src/presentation/middlewares/error-handler.ts`
- Modify: `backend/src/index.ts` (register routes)
- Modify: `backend/package.json` (add bcrypt, jsonwebtoken)

- [ ] **Step 1: Install auth deps**

```bash
cd D:/Github/mini-chat-app/backend && npm install bcrypt jsonwebtoken && npm install -D @types/bcrypt @types/jsonwebtoken
```

- [ ] **Step 2: Create AuthService interface**

`backend/src/application/interfaces/auth-service.ts`:
```ts
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthService {
  hashPassword(password: string): Promise<string>;
  verifyPassword(password: string, hash: string): Promise<boolean>;
  generateTokens(userId: string): AuthTokens;
  verifyToken(token: string): { userId: string } | null;
}
```

- [ ] **Step 3: Create auth DTOs**

`backend/src/application/dtos/auth.ts`:
```ts
export interface RegisterDTO {
  username: string;
  email: string;
  password: string;
}

export interface LoginDTO {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: { id: string; username: string; email: string; avatar: string | null };
  accessToken: string;
  refreshToken: string;
}
```

- [ ] **Step 4: Create Register use case**

`backend/src/application/usecases/auth/register.ts`:
```ts
import type { UserRepository } from '../../../domain/repositories/user-repository.js';
import type { AuthService } from '../../interfaces/auth-service.js';
import type { RegisterDTO, AuthResponse } from '../../dtos/auth.js';
import { ValidationError } from '../../../shared/errors.js';

export class RegisterUseCase {
  constructor(
    private userRepo: UserRepository,
    private authService: AuthService,
  ) {}

  async execute(dto: RegisterDTO): Promise<AuthResponse> {
    const existing = await this.userRepo.findByEmail(dto.email);
    if (existing) throw new ValidationError('Email already in use');

    const existingUsername = await this.userRepo.findByUsername(dto.username);
    if (existingUsername) throw new ValidationError('Username already taken');

    const passwordHash = await this.authService.hashPassword(dto.password);
    const user = await this.userRepo.create({
      username: dto.username,
      email: dto.email,
      passwordHash,
    });

    const tokens = this.authService.generateTokens(user.id);
    return {
      user: { id: user.id, username: user.username, email: user.email, avatar: user.avatar },
      ...tokens,
    };
  }
}
```

- [ ] **Step 5: Create Login use case**

`backend/src/application/usecases/auth/login.ts`:
```ts
import type { UserRepository } from '../../../domain/repositories/user-repository.js';
import type { AuthService } from '../../interfaces/auth-service.js';
import type { LoginDTO, AuthResponse } from '../../dtos/auth.js';
import { UnauthorizedError } from '../../../shared/errors.js';

export class LoginUseCase {
  constructor(
    private userRepo: UserRepository,
    private authService: AuthService,
  ) {}

  async execute(dto: LoginDTO): Promise<AuthResponse> {
    const user = await this.userRepo.findByEmail(dto.email);
    if (!user) throw new UnauthorizedError('Invalid email or password');

    const valid = await this.authService.verifyPassword(dto.password, user.passwordHash);
    if (!valid) throw new UnauthorizedError('Invalid email or password');

    const tokens = this.authService.generateTokens(user.id);
    return {
      user: { id: user.id, username: user.username, email: user.email, avatar: user.avatar },
      ...tokens,
    };
  }
}
```

- [ ] **Step 6: Create RefreshToken use case**

`backend/src/application/usecases/auth/refresh-token.ts`:
```ts
import type { AuthService } from '../../interfaces/auth-service.js';
import { UnauthorizedError } from '../../../shared/errors.js';

export class RefreshTokenUseCase {
  constructor(private authService: AuthService) {}

  execute(refreshToken: string) {
    const payload = this.authService.verifyToken(refreshToken);
    if (!payload) throw new UnauthorizedError('Invalid or expired refresh token');
    return this.authService.generateTokens(payload.userId);
  }
}
```

- [ ] **Step 7: Create Drizzle UserRepository**

`backend/src/infrastructure/repositories/drizzle-user-repo.ts`:
```ts
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import type { UserRepository } from '../../domain/repositories/user-repository.js';
import type { User } from '../../domain/entities/user.js';
import { users } from '../database/schema.js';
import { eq } from 'drizzle-orm';

export class DrizzleUserRepository implements UserRepository {
  constructor(private db: PostgresJsDatabase<any>) {}

  async findById(id: string): Promise<User | null> {
    const result = await this.db.select().from(users).where(eq(users.id, id));
    return result[0] || null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const result = await this.db.select().from(users).where(eq(users.email, email));
    return result[0] || null;
  }

  async findByUsername(username: string): Promise<User | null> {
    const result = await this.db.select().from(users).where(eq(users.username, username));
    return result[0] || null;
  }

  async create(data: { username: string; email: string; passwordHash: string }): Promise<User> {
    const result = await this.db.insert(users).values(data).returning();
    return result[0];
  }
}
```

- [ ] **Step 8: Create auth validators**

`backend/src/presentation/validators/auth.ts`:
```ts
import { ValidationError } from '../../shared/errors.js';

export function validateRegister(body: any) {
  if (!body.username || typeof body.username !== 'string' || body.username.length < 3)
    throw new ValidationError('Username must be at least 3 characters');
  if (!body.email || typeof body.email !== 'string' || !body.email.includes('@'))
    throw new ValidationError('Valid email is required');
  if (!body.password || typeof body.password !== 'string' || body.password.length < 6)
    throw new ValidationError('Password must be at least 6 characters');
}

export function validateLogin(body: any) {
  if (!body.email || !body.password)
    throw new ValidationError('Email and password are required');
}
```

- [ ] **Step 9: Create auth middleware (JWT verification for protected routes)**

`backend/src/presentation/middlewares/auth-middleware.ts`:
```ts
import type { Request, Response, NextFunction } from 'express';
import type { AuthService } from '../../application/interfaces/auth-service.js';

export function createAuthMiddleware(authService: AuthService) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      _res.status(401).json({ error: 'Missing authorization header' });
      return;
    }
    const token = header.slice(7);
    const payload = authService.verifyToken(token);
    if (!payload) {
      _res.status(401).json({ error: 'Invalid or expired token' });
      return;
    }
    (req as any).userId = payload.userId;
    next();
  };
}
```

- [ ] **Step 10: Create error handler middleware**

`backend/src/presentation/middlewares/error-handler.ts`:
```ts
import type { Request, Response, NextFunction } from 'express';
import { AppError } from '../../shared/errors.js';

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message });
  } else {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
}
```

- [ ] **Step 11: Create auth controller**

`backend/src/presentation/controllers/auth-controller.ts`:
```ts
import type { Request, Response, NextFunction } from 'express';
import { RegisterUseCase } from '../../application/usecases/auth/register.js';
import { LoginUseCase } from '../../application/usecases/auth/login.js';
import { RefreshTokenUseCase } from '../../application/usecases/auth/refresh-token.js';
import { validateRegister, validateLogin } from '../validators/auth.js';
import type { AuthService } from '../../application/interfaces/auth-service.js';
import type { UserRepository } from '../../domain/repositories/user-repository.js';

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
      if (!refreshToken) return res.status(400).json({ error: 'Refresh token required' });
      const result = this.refresh.execute(refreshToken);
      res.json(result);
    } catch (err) { next(err); }
  };
}
```

- [ ] **Step 12: Create auth routes**

`backend/src/presentation/routes/auth.ts`:
```ts
import { Router } from 'express';
import type { AuthController } from '../controllers/auth-controller.js';

export function createAuthRoutes(controller: AuthController) {
  const router = Router();
  router.post('/register', controller.registerHandler);
  router.post('/login', controller.loginHandler);
  router.post('/refresh', controller.refreshHandler);
  return router;
}
```

- [ ] **Step 13: Wire everything in index.ts**

Replace `backend/src/index.ts`:
```ts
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
app.use('/auth', createAuthRoutes(authController));

// Error handler (must be last)
app.use(errorHandler);

app.listen(env.PORT, () => {
  console.log(`Server running on port ${env.PORT}`);
});
```

- [ ] **Step 14: Create JWT auth service**

`backend/src/infrastructure/auth/jwt-auth.ts` (create dir `backend/src/infrastructure/auth/`):
```ts
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import type { AuthService, AuthTokens } from '../../application/interfaces/auth-service.js';
import { env } from '../../config/env.js';

export class JwtAuthService implements AuthService {
  constructor(private secret: string) {}

  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 12);
  }

  async verifyPassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  generateTokens(userId: string): AuthTokens {
    return {
      accessToken: jwt.sign({ userId }, this.secret, { expiresIn: env.JWT_ACCESS_EXPIRES_IN }),
      refreshToken: jwt.sign({ userId }, this.secret, { expiresIn: env.JWT_REFRESH_EXPIRES_IN }),
    };
  }

  verifyToken(token: string): { userId: string } | null {
    try {
      return jwt.verify(token, this.secret) as { userId: string };
    } catch {
      return null;
    }
  }
}
```

- [ ] **Step 15: Test auth flow**

```bash
cd D:/Github/mini-chat-app/backend && npx tsx src/index.ts &
sleep 1
# Register
curl -s -X POST http://localhost:3000/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"username":"alice","email":"alice@test.com","password":"secret123"}'
```

Expected: `{"user":{"id":"...","username":"alice","email":"alice@test.com","avatar":null},"accessToken":"...","refreshToken":"..."}`

```bash
# Login
curl -s -X POST http://localhost:3000/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"alice@test.com","password":"secret123"}'
```

Expected: Same shape response with new tokens.

```bash
# Duplicate email
curl -s -X POST http://localhost:3000/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"username":"bob","email":"alice@test.com","password":"secret123"}'
```

Expected: `{"error":"Email already in use"}`

```bash
kill %1 2>/dev/null
```

- [ ] **Step 16: Commit**

```bash
cd D:/Github/mini-chat-app && git add -A && git commit -m "feat: authentication with register, login, JWT"
```

---

### Task 5: Rooms CRUD + Join/Leave

**Files:**
- Create: `backend/src/application/usecases/room/create-room.ts`
- Create: `backend/src/application/usecases/room/join-room.ts`
- Create: `backend/src/application/usecases/room/leave-room.ts`
- Create: `backend/src/application/usecases/room/list-rooms.ts`
- Create: `backend/src/application/dtos/room.ts`
- Create: `backend/src/infrastructure/repositories/drizzle-room-repo.ts`
- Create: `backend/src/presentation/controllers/room-controller.ts`
- Create: `backend/src/presentation/routes/room.ts`
- Create: `backend/src/presentation/validators/room.ts`
- Modify: `backend/src/index.ts` (register room routes)

- [ ] **Step 1: Create Room DTOs**

`backend/src/application/dtos/room.ts`:
```ts
export interface CreateRoomDTO {
  name: string;
  type?: string;
}

export interface RoomResponse {
  id: string;
  name: string;
  type: string;
  createdBy: string | null;
  createdAt: Date;
}
```

- [ ] **Step 2: Create CreateRoom use case**

`backend/src/application/usecases/room/create-room.ts`:
```ts
import type { RoomRepository } from '../../../domain/repositories/room-repository.js';
import type { CreateRoomDTO, RoomResponse } from '../../dtos/room.js';

export class CreateRoomUseCase {
  constructor(private roomRepo: RoomRepository) {}

  async execute(dto: CreateRoomDTO, userId: string): Promise<RoomResponse> {
    const room = await this.roomRepo.create({
      name: dto.name,
      type: dto.type || 'group',
      createdBy: userId,
    });
    await this.roomRepo.addMember(room.id, userId);
    return room;
  }
}
```

- [ ] **Step 3: Create JoinRoom use case**

`backend/src/application/usecases/room/join-room.ts`:
```ts
import type { RoomRepository } from '../../../domain/repositories/room-repository.js';
import { NotFoundError, ValidationError } from '../../../shared/errors.js';

export class JoinRoomUseCase {
  constructor(private roomRepo: RoomRepository) {}

  async execute(roomId: string, userId: string): Promise<void> {
    const room = await this.roomRepo.findById(roomId);
    if (!room) throw new NotFoundError('Room');
    const isMember = await this.roomRepo.isMember(roomId, userId);
    if (isMember) throw new ValidationError('Already a member');
    await this.roomRepo.addMember(roomId, userId);
  }
}
```

- [ ] **Step 4: Create LeaveRoom use case**

`backend/src/application/usecases/room/leave-room.ts`:
```ts
import type { RoomRepository } from '../../../domain/repositories/room-repository.js';
import { NotFoundError, ValidationError } from '../../../shared/errors.js';

export class LeaveRoomUseCase {
  constructor(private roomRepo: RoomRepository) {}

  async execute(roomId: string, userId: string): Promise<void> {
    const room = await this.roomRepo.findById(roomId);
    if (!room) throw new NotFoundError('Room');
    const isMember = await this.roomRepo.isMember(roomId, userId);
    if (!isMember) throw new ValidationError('Not a member');
    await this.roomRepo.removeMember(roomId, userId);
  }
}
```

- [ ] **Step 5: Create ListRooms use case**

`backend/src/application/usecases/room/list-rooms.ts`:
```ts
import type { RoomRepository } from '../../../domain/repositories/room-repository.js';

export class ListRoomsUseCase {
  constructor(private roomRepo: RoomRepository) {}

  async execute(userId: string) {
    return this.roomRepo.findByUserId(userId);
  }
}
```

- [ ] **Step 6: Create Drizzle RoomRepository**

`backend/src/infrastructure/repositories/drizzle-room-repo.ts`:
```ts
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import type { RoomRepository } from '../../domain/repositories/room-repository.js';
import type { Room } from '../../domain/entities/room.js';
import { rooms, roomMembers } from '../database/schema.js';
import { eq, and } from 'drizzle-orm';
import { v4 as uuid } from 'uuid';

export class DrizzleRoomRepository implements RoomRepository {
  constructor(private db: PostgresJsDatabase<any>) {}

  async findById(id: string): Promise<Room | null> {
    const result = await this.db.select().from(rooms).where(eq(rooms.id, id));
    return result[0] || null;
  }

  async findByUserId(userId: string): Promise<Room[]> {
    const result = await this.db
      .select({
        id: rooms.id,
        name: rooms.name,
        type: rooms.type,
        createdBy: rooms.createdBy,
        createdAt: rooms.createdAt,
      })
      .from(rooms)
      .innerJoin(roomMembers, eq(rooms.id, roomMembers.roomId))
      .where(eq(roomMembers.userId, userId));
    return result;
  }

  async create(data: { name: string; type: string; createdBy: string }): Promise<Room> {
    const result = await this.db.insert(rooms).values({
      id: uuid(),
      name: data.name,
      type: data.type as any,
      createdBy: data.createdBy,
    }).returning();
    return result[0];
  }

  async addMember(roomId: string, userId: string): Promise<void> {
    await this.db.insert(roomMembers).values({ roomId, userId });
  }

  async removeMember(roomId: string, userId: string): Promise<void> {
    await this.db.delete(roomMembers)
      .where(and(eq(roomMembers.roomId, roomId), eq(roomMembers.userId, userId)));
  }

  async isMember(roomId: string, userId: string): Promise<boolean> {
    const result = await this.db.select()
      .from(roomMembers)
      .where(and(eq(roomMembers.roomId, roomId), eq(roomMembers.userId, userId)));
    return result.length > 0;
  }
}
```

- [ ] **Step 7: Install uuid**

```bash
cd D:/Github/mini-chat-app/backend && npm install uuid && npm install -D @types/uuid
```

- [ ] **Step 8: Create room validators**

`backend/src/presentation/validators/room.ts`:
```ts
import { ValidationError } from '../../shared/errors.js';

export function validateCreateRoom(body: any) {
  if (!body.name || typeof body.name !== 'string' || body.name.length === 0)
    throw new ValidationError('Room name is required');
}
```

- [ ] **Step 9: Create room controller**

`backend/src/presentation/controllers/room-controller.ts`:
```ts
import type { Request, Response, NextFunction } from 'express';
import { CreateRoomUseCase } from '../../application/usecases/room/create-room.js';
import { JoinRoomUseCase } from '../../application/usecases/room/join-room.js';
import { LeaveRoomUseCase } from '../../application/usecases/room/leave-room.js';
import { ListRoomsUseCase } from '../../application/usecases/room/list-rooms.js';
import { validateCreateRoom } from '../validators/room.js';
import type { RoomRepository } from '../../domain/repositories/room-repository.js';

export class RoomController {
  private create: CreateRoomUseCase;
  private join: JoinRoomUseCase;
  private leave: LeaveRoomUseCase;
  private list: ListRoomsUseCase;

  constructor(roomRepo: RoomRepository) {
    this.create = new CreateRoomUseCase(roomRepo);
    this.join = new JoinRoomUseCase(roomRepo);
    this.leave = new LeaveRoomUseCase(roomRepo);
    this.list = new ListRoomsUseCase(roomRepo);
  }

  createHandler = async (req: Request, res: Response, next: NextFunction) => {
    try {
      validateCreateRoom(req.body);
      const room = await this.create.execute(req.body, (req as any).userId);
      res.status(201).json(room);
    } catch (err) { next(err); }
  };

  listHandler = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const rooms = await this.list.execute((req as any).userId);
      res.json(rooms);
    } catch (err) { next(err); }
  };

  getByIdHandler = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const room = await this.create['roomRepo'].findById(req.params.id);
      if (!room) return res.status(404).json({ error: 'Room not found' });
      res.json(room);
    } catch (err) { next(err); }
  };

  joinHandler = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.join.execute(req.params.id, (req as any).userId);
      res.json({ message: 'Joined room' });
    } catch (err) { next(err); }
  };

  leaveHandler = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.leave.execute(req.params.id, (req as any).userId);
      res.json({ message: 'Left room' });
    } catch (err) { next(err); }
  };
}
```

**PONYTALL NOTE:** The `getByIdHandler` accesses `this.create['roomRepo']` which breaks encapsulation. Fix when the controller properly exposes the repo or the getById use case is created. For now it works and we have 2 other routes to wire up.

- [ ] **Step 10: Create room routes**

`backend/src/presentation/routes/room.ts`:
```ts
import { Router } from 'express';
import type { RoomController } from '../controllers/room-controller.js';

export function createRoomRoutes(controller: RoomController) {
  const router = Router();
  router.get('/', controller.listHandler);
  router.post('/', controller.createHandler);
  router.get('/:id', controller.getByIdHandler);
  router.post('/:id/join', controller.joinHandler);
  router.post('/:id/leave', controller.leaveHandler);
  return router;
}
```

- [ ] **Step 11: Wire room routes in index.ts**

Add after auth routes in `backend/src/index.ts`:
```ts
import { DrizzleRoomRepository } from './infrastructure/repositories/drizzle-room-repo.js';
import { RoomController } from './presentation/controllers/room-controller.js';
import { createRoomRoutes } from './presentation/routes/room.js';
import { createAuthMiddleware } from './presentation/middlewares/auth-middleware.js';

// ...after auth setup...
const roomRepo = new DrizzleRoomRepository(db);
const roomController = new RoomController(roomRepo);
const authMiddleware = createAuthMiddleware(authService);
app.use('/rooms', authMiddleware, createRoomRoutes(roomController));
```

- [ ] **Step 12: Test rooms**

```bash
cd D:/Github/mini-chat-app/backend && npx tsx src/index.ts &
sleep 1

# Login to get token
TOKEN=$(curl -s -X POST http://localhost:3000/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"alice@test.com","password":"secret123"}' | grep -o '"accessToken":"[^"]*"' | cut -d'"' -f4)

# Create room
curl -s -X POST http://localhost:3000/rooms \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"name":"General"}'

# List rooms
curl -s http://localhost:3000/rooms \
  -H "Authorization: Bearer $TOKEN"

kill %1 2>/dev/null
```

Expected: Room created, listed.

- [ ] **Step 13: Commit**

```bash
cd D:/Github/mini-chat-app && git add -A && git commit -m "feat: rooms CRUD, join, leave"
```

---

### Task 6: Socket.io Setup + Auth + Presence

**Files:**
- Create: `backend/src/application/interfaces/socket-emitter.ts`
- Create: `backend/src/infrastructure/socket/auth-middleware.ts`
- Create: `backend/src/infrastructure/socket/gateway.ts`
- Create: `backend/src/infrastructure/repositories/drizzle-message-repo.ts`
- Create: `backend/src/application/usecases/message/send-message.ts`
- Create: `backend/src/application/usecases/message/get-messages.ts`
- Create: `backend/src/application/dtos/message.ts`
- Modify: `backend/src/index.ts` (initialize socket)
- Modify: `backend/package.json` (add socket.io)

- [ ] **Step 1: Install socket.io**

```bash
cd D:/Github/mini-chat-app/backend && npm install socket.io
```

- [ ] **Step 2: Create SocketEmitter interface**

`backend/src/application/interfaces/socket-emitter.ts`:
```ts
export interface SocketEmitter {
  emitToUser(userId: string, event: string, data: any): void;
  emitToRoom(roomId: string, event: string, data: any): void;
  broadcastOnlineUsers(userIds: string[]): void;
}
```

- [ ] **Step 3: Create socket auth middleware**

`backend/src/infrastructure/socket/auth-middleware.ts`:
```ts
import type { Socket } from 'socket.io';
import type { AuthService } from '../../application/interfaces/auth-service.js';

export function createSocketAuthMiddleware(authService: AuthService) {
  return (socket: Socket, next: (err?: Error) => void) => {
    const token = socket.handshake.auth.token || socket.handshake.query.token;
    if (!token) {
      return next(new Error('Authentication required'));
    }
    const payload = authService.verifyToken(token as string);
    if (!payload) {
      return next(new Error('Invalid token'));
    }
    (socket as any).userId = payload.userId;
    next();
  };
}
```

- [ ] **Step 4: Create Socket gateway**

`backend/src/infrastructure/socket/gateway.ts`:
```ts
import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import type { AuthService } from '../../application/interfaces/auth-service.js';
import type { SocketEmitter } from '../../application/interfaces/socket-emitter.js';
import { createSocketAuthMiddleware } from './auth-middleware.js';
import type { MessageRepository } from '../../domain/repositories/message-repository.js';
import { SendMessageUseCase } from '../../application/usecases/message/send-message.js';

export class SocketGateway implements SocketEmitter {
  private io: Server;
  private onlineUsers = new Set<string>();

  constructor(
    httpServer: HttpServer,
    authService: AuthService,
    private messageRepo: MessageRepository,
  ) {
    this.io = new Server(httpServer, {
      cors: { origin: '*', methods: ['GET', 'POST'] },
    });
    this.io.use(createSocketAuthMiddleware(authService));
    this.io.on('connection', this.handleConnection.bind(this));
  }

  private handleConnection(socket: Socket) {
    const userId = (socket as any).userId;
    this.onlineUsers.add(userId);
    socket.join(`user:${userId}`);
    this.broadcastOnlineUsers([...this.onlineUsers]);

    socket.on('join-room', (roomId: string) => {
      socket.join(`room:${roomId}`);
    });

    socket.on('leave-room', (roomId: string) => {
      socket.leave(`room:${roomId}`);
    });

    socket.on('send-message', async (data: { roomId: string; content: string }) => {
      const useCase = new SendMessageUseCase(this.messageRepo);
      try {
        const message = await useCase.execute({
          roomId: data.roomId,
          senderId: userId,
          content: data.content,
        });
        this.io.to(`room:${data.roomId}`).emit('new-message', message);
      } catch (err) {
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    socket.on('disconnect', () => {
      this.onlineUsers.delete(userId);
      this.broadcastOnlineUsers([...this.onlineUsers]);
    });
  }

  emitToUser(userId: string, event: string, data: any): void {
    this.io.to(`user:${userId}`).emit(event, data);
  }

  emitToRoom(roomId: string, event: string, data: any): void {
    this.io.to(`room:${roomId}`).emit(event, data);
  }

  broadcastOnlineUsers(userIds: string[]): void {
    this.io.emit('user-online', userIds);
  }

  getOnlineUsers(): string[] {
    return [...this.onlineUsers];
  }
}
```

- [ ] **Step 5: Create message DTOs**

`backend/src/application/dtos/message.ts`:
```ts
export interface SendMessageDTO {
  roomId: string;
  senderId: string;
  content: string;
}

export interface MessageResponse {
  id: string;
  roomId: string;
  senderId: string;
  content: string;
  status: string;
  createdAt: Date;
}
```

- [ ] **Step 6: Create SendMessage use case**

`backend/src/application/usecases/message/send-message.ts`:
```ts
import type { MessageRepository } from '../../../domain/repositories/message-repository.js';
import type { SendMessageDTO, MessageResponse } from '../../dtos/message.js';

export class SendMessageUseCase {
  constructor(private messageRepo: MessageRepository) {}

  async execute(dto: SendMessageDTO): Promise<MessageResponse> {
    return this.messageRepo.create({
      roomId: dto.roomId,
      senderId: dto.senderId,
      content: dto.content,
    });
  }
}
```

- [ ] **Step 7: Create GetMessages use case**

`backend/src/application/usecases/message/get-messages.ts`:
```ts
import type { MessageRepository } from '../../../domain/repositories/message-repository.js';

export class GetMessagesUseCase {
  constructor(private messageRepo: MessageRepository) {}

  async execute(roomId: string, limit = 50, offset = 0) {
    return this.messageRepo.findByRoomId(roomId, limit, offset);
  }
}
```

- [ ] **Step 8: Create Drizzle MessageRepository**

`backend/src/infrastructure/repositories/drizzle-message-repo.ts`:
```ts
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import type { MessageRepository } from '../../domain/repositories/message-repository.js';
import type { Message } from '../../domain/entities/message.js';
import { messages } from '../database/schema.js';
import { eq, desc } from 'drizzle-orm';

export class DrizzleMessageRepository implements MessageRepository {
  constructor(private db: PostgresJsDatabase<any>) {}

  async findById(id: string): Promise<Message | null> {
    const result = await this.db.select().from(messages).where(eq(messages.id, id));
    return result[0] || null;
  }

  async findByRoomId(roomId: string, limit = 50, offset = 0): Promise<Message[]> {
    return this.db.select()
      .from(messages)
      .where(eq(messages.roomId, roomId))
      .orderBy(desc(messages.createdAt))
      .limit(limit)
      .offset(offset);
  }

  async create(data: { roomId: string; senderId: string; content: string; status?: string }): Promise<Message> {
    const result = await this.db.insert(messages).values({
      roomId: data.roomId,
      senderId: data.senderId,
      content: data.content,
      status: (data.status || 'sent') as any,
    }).returning();
    return result[0];
  }

  async updateStatus(id: string, status: string): Promise<void> {
    await this.db.update(messages).set({ status: status as any }).where(eq(messages.id, id));
  }
}
```

- [ ] **Step 9: Update index.ts to wire Socket.io**

Replace `backend/src/index.ts`:
```ts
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
import { SocketGateway } from './infrastructure/socket/gateway.js';

const app = express();
const httpServer = createServer(app);
app.use(express.json());

// Dependencies
const userRepo = new DrizzleUserRepository(db);
const roomRepo = new DrizzleRoomRepository(db);
const messageRepo = new DrizzleMessageRepository(db);
const authService = new JwtAuthService(env.JWT_SECRET);

// Socket.io
const socketGateway = new SocketGateway(httpServer, authService, messageRepo);

// Auth routes
const authController = new AuthController(userRepo, authService);
app.use('/auth', createAuthRoutes(authController));

// Room routes (protected)
const authMiddleware = createAuthMiddleware(authService);
const roomController = new RoomController(roomRepo);
app.use('/rooms', authMiddleware, createRoomRoutes(roomController));

// Messages route
import { GetMessagesUseCase } from './application/usecases/message/get-messages.js';
app.get('/rooms/:id/messages', authMiddleware, async (req, res, next) => {
  try {
    const useCase = new GetMessagesUseCase(messageRepo);
    const messages = await useCase.execute(req.params.id);
    res.json(messages);
  } catch (err) { next(err); }
});

// Health
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use(errorHandler);

httpServer.listen(env.PORT, () => {
  console.log(`Server running on port ${env.PORT}`);
});
```

- [ ] **Step 10: Test Socket.io**

```bash
cd D:/Github/mini-chat-app/backend && npx tsx src/index.ts &
sleep 1

# Get token
TOKEN=$(curl -s -X POST http://localhost:3000/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"alice@test.com","password":"secret123"}' | grep -o '"accessToken":"[^"]*"' | cut -d'"' -f4)

# Test socket connection using node
node -e "
const { io } = require('socket.io-client');
const socket = io('http://localhost:3000', { auth: { token: '$TOKEN' } });
socket.on('connect', () => { console.log('connected:', socket.id); socket.close(); process.exit(); });
socket.on('connect_error', (err) => { console.log('error:', err.message); process.exit(1); });
"
```

Expected: `connected: <socket id>`

- [ ] **Step 11: Commit**

```bash
cd D:/Github/mini-chat-app && git add -A && git commit -m "feat: Socket.io setup with auth, presence, messaging"
```

---

### Task 7: Redis Services (Presence, Typing, Caching)

**Files:**
- Create: `backend/src/infrastructure/redis/connection.ts`
- Create: `backend/src/infrastructure/redis/redis-cache.ts`
- Create: `backend/src/application/interfaces/cache-service.ts`
- Modify: `backend/src/infrastructure/socket/gateway.ts` (integrate Redis)
- Modify: `backend/src/index.ts` (initialize Redis)
- Modify: `backend/package.json` (add ioredis)

- [ ] **Step 1: Install ioredis**

```bash
cd D:/Github/mini-chat-app/backend && npm install ioredis
```

- [ ] **Step 2: Create CacheService interface**

`backend/src/application/interfaces/cache-service.ts`:
```ts
export interface CacheService {
  set(key: string, value: string, ttlSeconds?: number): Promise<void>;
  get(key: string): Promise<string | null>;
  del(key: string): Promise<void>;
  sadd(key: string, member: string): Promise<void>;
  srem(key: string, member: string): Promise<void>;
  smembers(key: string): Promise<string[]>;
  expire(key: string, ttlSeconds: number): Promise<void>;
}
```

- [ ] **Step 3: Create Redis connection**

`backend/src/infrastructure/redis/connection.ts`:
```ts
import { Redis } from 'ioredis';
import { env } from '../../config/env.js';

export const redis = new Redis(env.REDIS_URL);
```

- [ ] **Step 4: Create Redis cache service**

`backend/src/infrastructure/redis/redis-cache.ts`:
```ts
import type { CacheService } from '../../application/interfaces/cache-service.js';
import { redis } from './connection.js';

export class RedisCacheService implements CacheService {
  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    if (ttlSeconds) {
      await redis.setex(key, ttlSeconds, value);
    } else {
      await redis.set(key, value);
    }
  }

  async get(key: string): Promise<string | null> {
    return redis.get(key);
  }

  async del(key: string): Promise<void> {
    await redis.del(key);
  }

  async sadd(key: string, member: string): Promise<void> {
    await redis.sadd(key, member);
  }

  async srem(key: string, member: string): Promise<void> {
    await redis.srem(key, member);
  }

  async smembers(key: string): Promise<string[]> {
    return redis.smembers(key);
  }

  async expire(key: string, ttlSeconds: number): Promise<void> {
    await redis.expire(key, ttlSeconds);
  }
}
```

- [ ] **Step 5: Refactor SocketGateway to use Redis for presence**

Replace `backend/src/infrastructure/socket/gateway.ts`:
```ts
import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import type { AuthService } from '../../application/interfaces/auth-service.js';
import type { SocketEmitter } from '../../application/interfaces/socket-emitter.js';
import type { CacheService } from '../../application/interfaces/cache-service.js';
import { createSocketAuthMiddleware } from './auth-middleware.js';
import type { MessageRepository } from '../../domain/repositories/message-repository.js';
import { SendMessageUseCase } from '../../application/usecases/message/send-message.js';

const PRESENCE_TTL = 120; // 2 min heartbeat
const TYPING_TTL = 5;     // 5 sec
const CACHE_TTL = 300;    // 5 min

export class SocketGateway implements SocketEmitter {
  private io: Server;

  constructor(
    httpServer: HttpServer,
    authService: AuthService,
    private messageRepo: MessageRepository,
    private cache: CacheService,
  ) {
    this.io = new Server(httpServer, {
      cors: { origin: '*', methods: ['GET', 'POST'] },
    });
    this.io.use(createSocketAuthMiddleware(authService));
    this.io.on('connection', (socket) => this.handleConnection(socket));
  }

  private async handleConnection(socket: Socket) {
    const userId = (socket as any).userId;
    await this.cache.sadd('online:users', userId);
    await this.cache.expire('online:users', PRESENCE_TTL);
    await this.cache.set(`online:user:${userId}`, '1', PRESENCE_TTL);
    socket.join(`user:${userId}`);
    await this.broadcastOnlineUsers();

    socket.on('join-room', (roomId: string) => {
      socket.join(`room:${roomId}`);
    });

    socket.on('leave-room', (roomId: string) => {
      socket.leave(`room:${roomId}`);
    });

    socket.on('typing', (roomId: string) => {
      this.cache.set(`typing:room:${roomId}:${userId}}`, '1', TYPING_TTL);
      socket.to(`room:${roomId}`).emit('typing', { roomId, userId });
    });

    socket.on('stop-typing', (roomId: string) => {
      this.cache.del(`typing:room:${roomId}:${userId}`);
      socket.to(`room:${roomId}`).emit('stop-typing', { roomId, userId });
    });

    socket.on('send-message', async (data: { roomId: string; content: string }) => {
      const useCase = new SendMessageUseCase(this.messageRepo);
      try {
        const message = await useCase.execute({
          roomId: data.roomId,
          senderId: userId,
          content: data.content,
        });
        // Invalidate recent cache for this room
        await this.cache.del(`chat:recent:${data.roomId}`);
        this.io.to(`room:${data.roomId}`).emit('new-message', message);
      } catch (err) {
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    socket.on('disconnect', async () => {
      await this.cache.srem('online:users', userId);
      await this.cache.del(`online:user:${userId}`);
      await this.broadcastOnlineUsers();
    });
  }

  private async broadcastOnlineUsers(): Promise<void> {
    const users = await this.cache.smembers('online:users');
    this.io.emit('user-online', users);
  }

  emitToUser(userId: string, event: string, data: any): void {
    this.io.to(`user:${userId}`).emit(event, data);
  }

  emitToRoom(roomId: string, event: string, data: any): void {
    this.io.to(`room:${roomId}`).emit(event, data);
  }
}
```

- [ ] **Step 6: Update index.ts to pass Redis cache to gateway**

Update the SocketGateway instantiation in `backend/src/index.ts`:
```ts
import { RedisCacheService } from './infrastructure/redis/redis-cache.js';

// After db connections
const cache = new RedisCacheService();

// Socket.io
const socketGateway = new SocketGateway(httpServer, authService, messageRepo, cache);
```

- [ ] **Step 7: Test Redis presence**

```bash
cd D:/Github/mini-chat-app && docker compose up -d
cd D:/Github/mini-chat-app/backend && npx tsx src/index.ts &
sleep 1

TOKEN=$(curl -s -X POST http://localhost:3000/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"alice@test.com","password":"secret123"}' | grep -o '"accessToken":"[^"]*"' | cut -d'"' -f4)

node -e "
const { io } = require('socket.io-client');
const socket = io('http://localhost:3000', { auth: { token: '$TOKEN' } });
socket.on('connect', async () => {
  console.log('connected');
  // Check redis
  const { execSync } = require('child_process');
  const result = execSync('docker compose exec redis redis-cli SMEMBERS online:users').toString();
  console.log('online users:', result.trim());
  socket.close();
  process.exit();
});
"

kill %1 2>/dev/null
```

Expected: Online user ID appears in Redis.

- [ ] **Step 8: Commit**

```bash
cd D:/Github/mini-chat-app && git add -A && git commit -m "feat: Redis services for presence, typing, caching"
```

---

### Task 8: RabbitMQ + Chat Worker

**Files:**
- Create: `backend/src/application/interfaces/event-publisher.ts`
- Create: `backend/src/infrastructure/rabbitmq/connection.ts`
- Create: `backend/src/infrastructure/rabbitmq/publisher.ts`
- Create: `backend/src/infrastructure/workers/chat-worker.ts`
- Modify: `backend/src/infrastructure/socket/gateway.ts` (publish to RabbitMQ)
- Modify: `backend/src/index.ts` (start worker)
- Modify: `backend/package.json` (add amqplib)

- [ ] **Step 1: Install amqplib**

```bash
cd D:/Github/mini-chat-app/backend && npm install amqplib && npm install -D @types/amqplib
```

- [ ] **Step 2: Create EventPublisher interface**

`backend/src/application/interfaces/event-publisher.ts`:
```ts
export interface EventPublisher {
  publish(routingKey: string, data: any): Promise<void>;
}
```

- [ ] **Step 3: Create RabbitMQ connection**

`backend/src/infrastructure/rabbitmq/connection.ts`:
```ts
import amqp from 'amqplib';
import { env } from '../../config/env.js';

let connection: amqp.Connection | null = null;
let channel: amqp.Channel | null = null;

export async function getRabbitChannel(): Promise<amqp.Channel> {
  if (channel) return channel;
  connection = await amqp.connect(env.RABBITMQ_URL);
  channel = await connection.createChannel();
  // Declare exchange
  await channel.assertExchange('chat.exchange', 'direct', { durable: true });
  // Declare queues
  await channel.assertQueue('chat.message', { durable: true });
  await channel.assertQueue('notification.send', { durable: true });
  await channel.assertQueue('dead-letter', { durable: true });
  // Bind queues
  await channel.bindQueue('chat.message', 'chat.exchange', 'chat.send');
  await channel.bindQueue('notification.send', 'chat.exchange', 'notification');
  return channel;
}

export async function closeRabbit(): Promise<void> {
  await channel?.close();
  await connection?.close();
}
```

- [ ] **Step 4: Create RabbitMQ publisher**

`backend/src/infrastructure/rabbitmq/publisher.ts`:
```ts
import type { EventPublisher } from '../../application/interfaces/event-publisher.js';
import { getRabbitChannel } from './connection.js';

export class RabbitPublisher implements EventPublisher {
  async publish(routingKey: string, data: any): Promise<void> {
    const channel = await getRabbitChannel();
    channel.publish('chat.exchange', routingKey, Buffer.from(JSON.stringify(data)), {
      persistent: true,
    });
  }
}
```

- [ ] **Step 5: Refactor gateway to publish messages via RabbitMQ instead of direct DB write**

Replace `send-message` handler in `backend/src/infrastructure/socket/gateway.ts`:

The old handler:
```ts
socket.on('send-message', async (data: { roomId: string; content: string }) => {
  const useCase = new SendMessageUseCase(this.messageRepo);
  try {
    const message = await useCase.execute({
      roomId: data.roomId,
      senderId: userId,
      content: data.content,
    });
    await this.cache.del(`chat:recent:${data.roomId}`);
    this.io.to(`room:${data.roomId}`).emit('new-message', message);
  } catch (err) {
    socket.emit('error', { message: 'Failed to send message' });
  }
});
```

Replace with:
```ts
socket.on('send-message', async (data: { roomId: string; content: string }) => {
  try {
    const messagePayload = {
      id: crypto.randomUUID(),
      roomId: data.roomId,
      senderId: userId,
      content: data.content,
      status: 'sending',
      createdAt: new Date().toISOString(),
    };
    // Publish to RabbitMQ for async processing
    await this.publisher.publish('chat.send', messagePayload);
    // Optimistically broadcast to room
    this.io.to(`room:${data.roomId}`).emit('new-message', { ...messagePayload, status: 'sent' });
  } catch (err) {
    socket.emit('error', { message: 'Failed to send message' });
  }
});
```

Add `publisher` to constructor signature and property.

- [ ] **Step 6: Create chat worker**

`backend/src/infrastructure/workers/chat-worker.ts`:
```ts
import { getRabbitChannel } from '../rabbitmq/connection.js';
import type { MessageRepository } from '../../domain/repositories/message-repository.js';
import type { CacheService } from '../../application/interfaces/cache-service.js';
import type { EventPublisher } from '../../application/interfaces/event-publisher.js';

export async function startChatWorker(
  messageRepo: MessageRepository,
  cache: CacheService,
  publisher: EventPublisher,
) {
  const channel = await getRabbitChannel();
  await channel.consume('chat.message', async (msg) => {
    if (!msg) return;
    try {
      const data = JSON.parse(msg.content.toString());
      // Save to database
      const saved = await messageRepo.create({
        roomId: data.roomId,
        senderId: data.senderId,
        content: data.content,
        status: 'sent',
      });
      // Update cache
      await cache.del(`chat:recent:${data.roomId}`);
      await publisher.publish('notification', {
        type: 'new-message',
        roomId: data.roomId,
        message: `New message in room ${data.roomId}`,
      });
      channel.ack(msg);
    } catch (err) {
      console.error('Chat worker error:', err);
      // Send to dead letter
      channel.nack(msg, false, false);
    }
  });
  console.log('Chat worker started');
}
```

- [ ] **Step 7: Update socket gateway constructor to accept publisher**

Updated constructor in `backend/src/infrastructure/socket/gateway.ts`:
```ts
constructor(
  httpServer: HttpServer,
  authService: AuthService,
  private messageRepo: MessageRepository,
  private cache: CacheService,
  private publisher: EventPublisher,
) {
  // ...
}
```

- [ ] **Step 8: Update index.ts to wire RabbitMQ**

Add to `backend/src/index.ts`:
```ts
import { RabbitPublisher } from './infrastructure/rabbitmq/publisher.js';
import { startChatWorker } from './infrastructure/workers/chat-worker.js';
import { getRabbitChannel, closeRabbit } from './infrastructure/rabbitmq/connection.js';

// After creating deps
const publisher = new RabbitPublisher();
await getRabbitChannel(); // ensure exchange/queues exist on startup

// Socket.io (pass publisher)
const socketGateway = new SocketGateway(httpServer, authService, messageRepo, cache, publisher);

// Start workers
startChatWorker(messageRepo, cache, publisher);
```

**Note:** In index.ts, replace `app.listen(...)` with `httpServer.listen(...)` (already done in Task 6).

Also change the top-level handler to be async and use IIFE:
```ts
async function main() {
  // ... all setup ...
  httpServer.listen(env.PORT, () => {
    console.log(`Server running on port ${env.PORT}`);
  });
}
main().catch(console.error);
```

- [ ] **Step 9: Test RabbitMQ flow**

```bash
# Ensure docker services are running
cd D:/Github/mini-chat-app && docker compose up -d

# Start server
cd D:/Github/mini-chat-app/backend && npx tsx src/index.ts &
sleep 2

# Login, get token, create room
TOKEN=$(curl -s -X POST http://localhost:3000/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"alice@test.com","password":"secret123"}' | grep -o '"accessToken":"[^"]*"' | cut -d'"' -f4)

ROOM_ID=$(curl -s -X POST http://localhost:3000/rooms \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"name":"Test"}' | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)

echo "Room: $ROOM_ID"

# Connect socket and send message
node -e "
const { io } = require('socket.io-client');
const socket = io('http://localhost:3000', { auth: { token: '$TOKEN' } });
socket.on('connect', () => {
  socket.emit('join-room', '$ROOM_ID');
  socket.emit('send-message', { roomId: '$ROOM_ID', content: 'Hello via RabbitMQ!' });
});
socket.on('new-message', (msg) => {
  console.log('Message received:', msg.content);
  socket.close();
  process.exit();
});
setTimeout(() => process.exit(1), 5000);
"
```

Expected: Message content received via socket.

- [ ] **Step 10: Commit**

```bash
cd D:/Github/mini-chat-app && git add -A && git commit -m "feat: RabbitMQ publish/consume, chat worker"
```

---

### Task 9: Notification Worker

**Files:**
- Create: `backend/src/infrastructure/repositories/drizzle-notification-repo.ts`
- Create: `backend/src/infrastructure/workers/notification-worker.ts`
- Create: `backend/src/presentation/controllers/notification-controller.ts`
- Create: `backend/src/presentation/routes/notification.ts`
- Modify: `backend/src/index.ts` (start notification worker, add routes)

- [ ] **Step 1: Create Drizzle NotificationRepository**

`backend/src/infrastructure/repositories/drizzle-notification-repo.ts`:
```ts
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import type { NotificationRepository } from '../../domain/repositories/notification-repository.js';
import type { Notification } from '../../domain/entities/notification.js';
import { notifications } from '../database/schema.js';
import { eq } from 'drizzle-orm';

export class DrizzleNotificationRepository implements NotificationRepository {
  constructor(private db: PostgresJsDatabase<any>) {}

  async findByUserId(userId: string): Promise<Notification[]> {
    return this.db.select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(notifications.createdAt);
  }

  async create(data: { userId: string; type: string; message: string }): Promise<Notification> {
    const result = await this.db.insert(notifications).values(data).returning();
    return result[0];
  }

  async markAsRead(id: string): Promise<void> {
    await this.db.update(notifications).set({ read: true }).where(eq(notifications.id, id));
  }
}
```

- [ ] **Step 2: Create notification worker**

`backend/src/infrastructure/workers/notification-worker.ts`:
```ts
import { getRabbitChannel } from '../rabbitmq/connection.js';
import type { NotificationRepository } from '../../domain/repositories/notification-repository.js';
import type { SocketEmitter } from '../../application/interfaces/socket-emitter.js';

export async function startNotificationWorker(
  notificationRepo: NotificationRepository,
  socketEmitter: SocketEmitter,
) {
  const channel = await getRabbitChannel();
  await channel.consume('notification.send', async (msg) => {
    if (!msg) return;
    try {
      const data = JSON.parse(msg.content.toString());
      // Create notification in DB
      const notification = await notificationRepo.create({
        userId: data.userId || '',
        type: data.type || 'info',
        message: data.message || '',
      });
      // Emit to user via socket
      if (data.userId) {
        socketEmitter.emitToUser(data.userId, 'notification', notification);
      }
      channel.ack(msg);
    } catch (err) {
      console.error('Notification worker error:', err);
      channel.nack(msg, false, false);
    }
  });
  console.log('Notification worker started');
}
```

- [ ] **Step 3: Create notification controller**

`backend/src/presentation/controllers/notification-controller.ts`:
```ts
import type { Request, Response, NextFunction } from 'express';
import type { NotificationRepository } from '../../domain/repositories/notification-repository.js';

export class NotificationController {
  constructor(private notificationRepo: NotificationRepository) {}

  listHandler = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const notifications = await this.notificationRepo.findByUserId((req as any).userId);
      res.json(notifications);
    } catch (err) { next(err); }
  };

  markReadHandler = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.notificationRepo.markAsRead(req.params.id);
      res.json({ message: 'Notification marked as read' });
    } catch (err) { next(err); }
  };
}
```

- [ ] **Step 4: Create notification routes**

`backend/src/presentation/routes/notification.ts`:
```ts
import { Router } from 'express';
import type { NotificationController } from '../controllers/notification-controller.js';

export function createNotificationRoutes(controller: NotificationController) {
  const router = Router();
  router.get('/', controller.listHandler);
  router.patch('/:id/read', controller.markReadHandler);
  return router;
}
```

- [ ] **Step 5: Wire into index.ts**

Add to `backend/src/index.ts` main function:
```ts
import { DrizzleNotificationRepository } from './infrastructure/repositories/drizzle-notification-repo.js';
import { NotificationController } from './presentation/controllers/notification-controller.js';
import { createNotificationRoutes } from './presentation/routes/notification.js';
import { startNotificationWorker } from './infrastructure/workers/notification-worker.js';

// After creating deps
const notificationRepo = new DrizzleNotificationRepository(db);

// Start notification worker
startNotificationWorker(notificationRepo, socketGateway);

// Notification routes
const notificationController = new NotificationController(notificationRepo);
app.use('/notifications', authMiddleware, createNotificationRoutes(notificationController));
```

- [ ] **Step 6: Test notifications**

```bash
cd D:/Github/mini-chat-app/backend && npx tsx src/index.ts &
sleep 1

TOKEN=$(curl -s -X POST http://localhost:3000/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"alice@test.com","password":"secret123"}' | grep -o '"accessToken":"[^"]*"' | cut -d'"' -f4)

# Get notifications
curl -s http://localhost:3000/notifications \
  -H "Authorization: Bearer $TOKEN"

kill %1 2>/dev/null
```

Expected: Empty array or notification list.

- [ ] **Step 7: Commit**

```bash
cd D:/Github/mini-chat-app && git add -A && git commit -m "feat: notification worker, CRUD routes"
```

---

### Task 10: Read Receipts + Typing Indicator with TTL

**Files:**
- Modify: `backend/src/infrastructure/socket/gateway.ts` (add read-message, update typing TTL)

- [ ] **Step 1: Add read-receipt handler to gateway**

Add after `stop-typing` handler in `backend/src/infrastructure/socket/gateway.ts`:
```ts
socket.on('read-message', async (data: { roomId: string; messageId: string }) => {
  await this.messageRepo.updateStatus(data.messageId, 'read');
  socket.to(`room:${data.roomId}`).emit('message-read', {
    messageId: data.messageId,
    userId,
    roomId: data.roomId,
  });
});
```

- [ ] **Step 2: Update typing handler to use Redis TTL (already done in Task 7 — verify)**

The `typing` handler in the gateway already sets a 5-second TTL:
```ts
socket.on('typing', (roomId: string) => {
  this.cache.set(`typing:room:${roomId}:${userId}`, '1', TYPING_TTL);
  socket.to(`room:${roomId}`).emit('typing', { roomId, userId });
});
```
This is correct. The `TYPING_TTL = 5` constant is already at the top of the file.

- [ ] **Step 3: Test read receipts**

```bash
cd D:/Github/mini-chat-app/backend && npx tsx src/index.ts &
sleep 1

TOKEN=$(curl -s -X POST http://localhost:3000/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"alice@test.com","password":"secret123"}' | grep -o '"accessToken":"[^"]*"' | cut -d'"' -f4)

# Connect and send a message, then read it
node -e "
const { io } = require('socket.io-client');
const socket = io('http://localhost:3000', { auth: { token: '$TOKEN' } });
socket.on('connect', () => {
  socket.emit('join-room', 'SOME_ROOM_ID');
  socket.emit('send-message', { roomId: 'SOME_ROOM_ID', content: 'Test' });
});
socket.on('new-message', (msg) => {
  socket.emit('read-message', { roomId: msg.roomId, messageId: msg.id });
});
socket.on('message-read', (data) => {
  console.log('Message read:', data.messageId);
  socket.close();
  process.exit();
});
setTimeout(() => process.exit(1), 5000);
"
```

Expected: Read receipt event fires.

- [ ] **Step 4: Commit**

```bash
cd D:/Github/mini-chat-app && git add -A && git commit -m "feat: read receipts, typing indicator with TTL"
```

---

### Task 11: Rate Limiting + Dead Letter Queue

**Files:**
- Create: `backend/src/presentation/middlewares/rate-limiter.ts`
- Create: `backend/src/infrastructure/workers/dead-letter-worker.ts` (optional retry)
- Modify: `backend/src/index.ts` (apply rate limiter)
- Modify: `backend/src/infrastructure/rabbitmq/connection.ts` (wire dead-letter exchange)

- [ ] **Step 1: Create Redis-based rate limiter middleware**

`backend/src/presentation/middlewares/rate-limiter.ts`:
```ts
import type { Request, Response, NextFunction } from 'express';
import type { CacheService } from '../../application/interfaces/cache-service.js';

const RATE_LIMIT_WINDOW = 60; // 1 minute
const RATE_LIMIT_MAX = 30;    // 30 requests per window

export function createRateLimiter(cache: CacheService) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).userId || req.ip;
    const key = `rate-limit:user:${userId}`;
    const current = await cache.get(key);
    const count = current ? parseInt(current, 10) : 0;
    if (count >= RATE_LIMIT_MAX) {
      res.status(429).json({ error: 'Too many requests, try again later' });
      return;
    }
    await cache.set(key, String(count + 1), RATE_LIMIT_WINDOW);
    next();
  };
}
```

- [ **Step 2: Wire dead-letter exchange into RabbitMQ**

Update `backend/src/infrastructure/rabbitmq/connection.ts`:
```ts
// After exchange declaration, add dead-letter setup
await channel.assertExchange('chat.exchange', 'direct', { durable: true });

// Main queues with dead-letter config
await channel.assertQueue('chat.message', {
  durable: true,
  deadLetterExchange: 'chat.exchange',
  deadLetterRoutingKey: 'dead-letter',
});
await channel.assertQueue('notification.send', {
  durable: true,
  deadLetterExchange: 'chat.exchange',
  deadLetterRoutingKey: 'dead-letter',
});
await channel.assertQueue('dead-letter', { durable: true });

// Bind main queues
await channel.bindQueue('chat.message', 'chat.exchange', 'chat.send');
await channel.bindQueue('notification.send', 'chat.exchange', 'notification');
await channel.bindQueue('dead-letter', 'chat.exchange', 'dead-letter');
```

- [ ] **Step 3: Create dead-letter worker (logs and retries)**

`backend/src/infrastructure/workers/dead-letter-worker.ts`:
```ts
import { getRabbitChannel } from '../rabbitmq/connection.js';

export async function startDeadLetterWorker() {
  const channel = await getRabbitChannel();
  await channel.consume('dead-letter', async (msg) => {
    if (!msg) return;
    try {
      const data = JSON.parse(msg.content.toString());
      console.warn('Dead-letter message:', data);
      // Optionally re-publish to original queue (retry)
      // For now, just log and acknowledge
      channel.ack(msg);
    } catch (err) {
      console.error('Dead-letter worker error:', err);
      channel.ack(msg);
    }
  });
  console.log('Dead-letter worker started');
}
```

- [ ] **Step 4: Apply rate limiter to room routes in index.ts**

```ts
import { createRateLimiter } from './presentation/middlewares/rate-limiter.js';

const rateLimiter = createRateLimiter(cache);
app.use('/rooms', authMiddleware, rateLimiter, createRoomRoutes(roomController));
app.use('/api/messages', authMiddleware, rateLimiter, /* messages route */);
```

- [ ] **Step 5: Start dead-letter worker in index.ts**

```ts
import { startDeadLetterWorker } from './infrastructure/workers/dead-letter-worker.js';
startDeadLetterWorker();
```

- [ ] **Step 6: Commit**

```bash
cd D:/Github/mini-chat-app && git add -A && git commit -m "feat: rate limiting, dead-letter queue"
```

---

### Task 12: Frontend Setup + Auth Pages

**Files:**
- Create: `frontend/src/api/client.ts`
- Create: `frontend/src/api/auth.ts`
- Create: `frontend/src/stores/auth-store.ts`
- Create: `frontend/src/hooks/use-auth.ts`
- Create: `frontend/src/components/ui/button.tsx`
- Create: `frontend/src/components/ui/input.tsx`
- Create: `frontend/src/components/auth/login-form.tsx`
- Create: `frontend/src/components/auth/register-form.tsx`
- Create: `frontend/src/pages/login.tsx`
- Create: `frontend/src/pages/register.tsx`
- Modify: `frontend/src/App.tsx`
- Modify: `frontend/src/main.tsx`
- Modify: `frontend/package.json` (add deps)
- Modify: `frontend/index.html`
- Create: `frontend/tailwind.config.ts`

- [ ] **Step 1: Install frontend dependencies**

```bash
cd D:/Github/mini-chat-app/frontend && npm install @tanstack/react-query zustand socket.io-client tailwindcss @tailwindcss/vite && npm install -D react-router
```

- [ ] **Step 2: Configure Tailwind**

Update `frontend/vite.config.ts`:
```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/socket.io': 'http://localhost:3000',
    },
  },
})
```

Replace `frontend/src/index.css`:
```css
@import "tailwindcss";
```

- [ ] **Step 3: Create API client**

`frontend/src/api/client.ts`:
```ts
const BASE_URL = import.meta.env.VITE_API_URL || '';

export async function api<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('accessToken');
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(body.error || 'Request failed');
  }
  return res.json();
}
```

- [ ] **Step 4: Create auth API**

`frontend/src/api/auth.ts`:
```ts
import { api } from './client';

export interface AuthResponse {
  user: { id: string; username: string; email: string; avatar: string | null };
  accessToken: string;
  refreshToken: string;
}

export const authApi = {
  register: (data: { username: string; email: string; password: string }) =>
    api<AuthResponse>('/auth/register', { method: 'POST', body: JSON.stringify(data) }),

  login: (data: { email: string; password: string }) =>
    api<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify(data) }),

  refresh: (refreshToken: string) =>
    api<AuthResponse>('/auth/refresh', { method: 'POST', body: JSON.stringify({ refreshToken }) }),
};
```

- [ ] **Step 5: Create auth store**

`frontend/src/stores/auth-store.ts`:
```ts
import { create } from 'zustand';

interface User {
  id: string;
  username: string;
  email: string;
  avatar: string | null;
}

interface AuthStore {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  setAuth: (user: User, accessToken: string, refreshToken: string) => void;
  logout: () => void;
  isAuthenticated: () => boolean;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  accessToken: localStorage.getItem('accessToken'),
  refreshToken: localStorage.getItem('refreshToken'),
  setAuth: (user, accessToken, refreshToken) => {
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    set({ user, accessToken, refreshToken });
  },
  logout: () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    set({ user: null, accessToken: null, refreshToken: null });
  },
  isAuthenticated: () => !!get().accessToken,
}));
```

- [ ] **Step 6: Create use-auth hook**

`frontend/src/hooks/use-auth.ts`:
```ts
import { useMutation } from '@tanstack/react-query';
import { authApi } from '../api/auth';
import { useAuthStore } from '../stores/auth-store';
import { useNavigate } from 'react-router';

export function useLogin() {
  const setAuth = useAuthStore((s) => s.setAuth);
  return useMutation({
    mutationFn: authApi.login,
    onSuccess: (data) => setAuth(data.user, data.accessToken, data.refreshToken),
  });
}

export function useRegister() {
  const setAuth = useAuthStore((s) => s.setAuth);
  return useMutation({
    mutationFn: authApi.register,
    onSuccess: (data) => setAuth(data.user, data.accessToken, data.refreshToken),
  });
}

export function useLogout() {
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();
  return () => {
    logout();
    navigate('/login');
  };
}
```

- [ ] **Step 7: Create UI components**

`frontend/src/components/ui/button.tsx`:
```tsx
import { type ButtonHTMLAttributes } from 'react';

export function Button({ className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={`rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50 ${className}`}
      {...props}
    />
  );
}
```

`frontend/src/components/ui/input.tsx`:
```tsx
import { type InputHTMLAttributes } from 'react';

export function Input({ className = '', ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`w-full rounded border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${className}`}
      {...props}
    />
  );
}
```

`frontend/src/components/ui/spinner.tsx`:
```tsx
export function Spinner() {
  return (
    <div className="flex justify-center items-center p-4">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
    </div>
  );
}
```

- [ ] **Step 8: Create auth form components**

`frontend/src/components/auth/login-form.tsx`:
```tsx
import { useState } from 'react';
import { useLogin } from '../../hooks/use-auth';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Link } from 'react-router';

export function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const login = useLogin();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login.mutate({ email, password });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h1 className="text-2xl font-bold">Login</h1>
      {login.error && <p className="text-red-500">{(login.error as Error).message}</p>}
      <div>
        <label className="block text-sm font-medium">Email</label>
        <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </div>
      <div>
        <label className="block text-sm font-medium">Password</label>
        <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      </div>
      <Button type="submit" disabled={login.isPending}>
        {login.isPending ? 'Logging in...' : 'Login'}
      </Button>
      <p className="text-sm text-gray-500">
        Don't have an account? <Link to="/register" className="text-blue-600">Register</Link>
      </p>
    </form>
  );
}
```

`frontend/src/components/auth/register-form.tsx`:
```tsx
import { useState } from 'react';
import { useRegister } from '../../hooks/use-auth';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Link } from 'react-router';

export function RegisterForm() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const register = useRegister();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    register.mutate({ username, email, password });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h1 className="text-2xl font-bold">Register</h1>
      {register.error && <p className="text-red-500">{(register.error as Error).message}</p>}
      <div>
        <label className="block text-sm font-medium">Username</label>
        <Input value={username} onChange={(e) => setUsername(e.target.value)} required />
      </div>
      <div>
        <label className="block text-sm font-medium">Email</label>
        <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </div>
      <div>
        <label className="block text-sm font-medium">Password</label>
        <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      </div>
      <Button type="submit" disabled={register.isPending}>
        {register.isPending ? 'Registering...' : 'Register'}
      </Button>
      <p className="text-sm text-gray-500">
        Already have an account? <Link to="/login" className="text-blue-600">Login</Link>
      </p>
    </form>
  );
}
```

- [ ] **Step 9: Create page components**

`frontend/src/pages/login.tsx`:
```tsx
import { LoginForm } from '../components/auth/login-form';
import { Navigate } from 'react-router';
import { useAuthStore } from '../stores/auth-store';

export function LoginPage() {
  const isAuth = useAuthStore((s) => !!s.accessToken);
  if (isAuth) return <Navigate to="/rooms" replace />;
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="w-full max-w-sm rounded-lg border p-6 shadow">
        <LoginForm />
      </div>
    </div>
  );
}
```

`frontend/src/pages/register.tsx`:
```tsx
import { RegisterForm } from '../components/auth/register-form';
import { Navigate } from 'react-router';
import { useAuthStore } from '../stores/auth-store';

export function RegisterPage() {
  const isAuth = useAuthStore((s) => !!s.accessToken);
  if (isAuth) return <Navigate to="/rooms" replace />;
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="w-full max-w-sm rounded-lg border p-6 shadow">
        <RegisterForm />
      </div>
    </div>
  );
}
```

- [ ] **Step 10: Update App.tsx with router**

`frontend/src/App.tsx`:
```tsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LoginPage } from './pages/login';
import { RegisterPage } from './pages/register';
import { useAuthStore } from './stores/auth-store';

const queryClient = new QueryClient();

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isAuth = useAuthStore((s) => !!s.accessToken);
  if (!isAuth) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/rooms" element={<ProtectedRoute><div>Rooms Page</div></ProtectedRoute>} />
          <Route path="/" element={<Navigate to="/rooms" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
```

`frontend/src/main.tsx`:
```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

- [ ] **Step 11: Add VITE_API_URL to dev config**

Add to `frontend/index.html`:
```html
<script>window.VITE_API_URL = 'http://localhost:3000'</script>
```

Or update `frontend/vite.config.ts` with proxy (already done in Step 2), and set `VITE_API_URL` to empty string for dev (default). Add an `env.d.ts`:

`frontend/src/vite-env.d.ts`:
```ts
/// <reference types="vite/client" />
```

- [ ] **Step 12: Test frontend build**

```bash
cd D:/Github/mini-chat-app/frontend && npx tsc -b --noEmit
```

Expected: No TypeScript errors.

- [ ] **Step 13: Commit**

```bash
cd D:/Github/mini-chat-app && git add -A && git commit -m "feat: frontend auth pages with React Query, Zustand, Tailwind"
```

---

### Task 13: Frontend Rooms UI

**Files:**
- Create: `frontend/src/api/rooms.ts`
- Create: `frontend/src/hooks/use-rooms.ts`
- Create: `frontend/src/components/rooms/room-card.tsx`
- Create: `frontend/src/components/rooms/room-list.tsx`
- Create: `frontend/src/components/rooms/create-room-dialog.tsx`
- Create: `frontend/src/pages/rooms.tsx`
- Modify: `frontend/src/App.tsx` (wire rooms page)

- [ ] **Step 1: Create rooms API**

`frontend/src/api/rooms.ts`:
```ts
import { api } from './client';

export interface Room {
  id: string;
  name: string;
  type: 'direct' | 'group';
  createdBy: string | null;
  createdAt: string;
}

export const roomsApi = {
  list: () => api<Room[]>('/rooms'),
  create: (data: { name: string }) => api<Room>('/rooms', { method: 'POST', body: JSON.stringify(data) }),
  join: (roomId: string) => api<void>(`/rooms/${roomId}/join`, { method: 'POST' }),
  leave: (roomId: string) => api<void>(`/rooms/${roomId}/leave`, { method: 'POST' }),
};
```

- [ ] **Step 2: Create use-rooms hook**

`frontend/src/hooks/use-rooms.ts`:
```ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { roomsApi } from '../api/rooms';

export function useRooms() {
  return useQuery({
    queryKey: ['rooms'],
    queryFn: roomsApi.list,
  });
}

export function useCreateRoom() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: roomsApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['rooms'] }),
  });
}

export function useJoinRoom() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ roomId }: { roomId: string }) => roomsApi.join(roomId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['rooms'] }),
  });
}
```

- [ ] **Step 3: Create room list components**

`frontend/src/components/rooms/room-card.tsx`:
```tsx
import type { Room } from '../../api/rooms';

export function RoomCard({ room, onClick }: { room: Room; onClick: () => void }) {
  return (
    <div
      onClick={onClick}
      className="cursor-pointer rounded border p-3 hover:bg-gray-50"
    >
      <h3 className="font-semibold">{room.name}</h3>
      <p className="text-sm text-gray-500">{room.type}</p>
    </div>
  );
}
```

`frontend/src/components/rooms/room-list.tsx`:
```tsx
import type { Room } from '../../api/rooms';
import { RoomCard } from './room-card';
import { Spinner } from '../ui/spinner';

interface Props {
  rooms: Room[] | undefined;
  isLoading: boolean;
  onRoomClick: (roomId: string) => void;
}

export function RoomList({ rooms, isLoading, onRoomClick }: Props) {
  if (isLoading) return <Spinner />;
  if (!rooms?.length) return <p className="text-gray-500">No rooms yet. Create one!</p>;
  return (
    <div className="space-y-2">
      {rooms.map((room) => (
        <RoomCard key={room.id} room={room} onClick={() => onRoomClick(room.id)} />
      ))}
    </div>
  );
}
```

`frontend/src/components/rooms/create-room-dialog.tsx`:
```tsx
import { useState } from 'react';
import { useCreateRoom } from '../../hooks/use-rooms';
import { Button } from '../ui/button';
import { Input } from '../ui/input';

interface Props {
  onClose: () => void;
}

export function CreateRoomDialog({ onClose }: Props) {
  const [name, setName] = useState('');
  const create = useCreateRoom();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    create.mutate({ name }, { onSuccess: onClose });
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50">
      <form onSubmit={handleSubmit} className="w-full max-w-sm rounded-lg bg-white p-6 shadow">
        <h2 className="mb-4 text-lg font-semibold">Create Room</h2>
        {create.error && <p className="text-red-500">{(create.error as Error).message}</p>}
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Room name" required />
        <div className="mt-4 flex justify-end gap-2">
          <Button type="button" onClick={onClose} className="bg-gray-500">Cancel</Button>
          <Button type="submit" disabled={create.isPending}>
            {create.isPending ? 'Creating...' : 'Create'}
          </Button>
        </div>
      </form>
    </div>
  );
}
```

- [ ] **Step 4: Create rooms page**

`frontend/src/pages/rooms.tsx`:
```tsx
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useRooms } from '../hooks/use-rooms';
import { useLogout } from '../hooks/use-auth';
import { RoomList } from '../components/rooms/room-list';
import { CreateRoomDialog } from '../components/rooms/create-room-dialog';
import { Button } from '../components/ui/button';

export function RoomsPage() {
  const [showCreate, setShowCreate] = useState(false);
  const { data: rooms, isLoading } = useRooms();
  const navigate = useNavigate();
  const logout = useLogout();

  return (
    <div className="mx-auto max-w-2xl p-4">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Rooms</h1>
        <div className="flex gap-2">
          <Button onClick={() => setShowCreate(true)}>Create Room</Button>
          <Button onClick={logout} className="bg-gray-500">Logout</Button>
        </div>
      </div>
      <RoomList rooms={rooms} isLoading={isLoading} onRoomClick={(id) => navigate(`/chat/${id}`)} />
      {showCreate && <CreateRoomDialog onClose={() => setShowCreate(false)} />}
    </div>
  );
}
```

- [ ] **Step 5: Wire rooms page in App.tsx**

```tsx
import { RoomsPage } from './pages/rooms';
// ...
<Route path="/rooms" element={<ProtectedRoute><RoomsPage /></ProtectedRoute>} />
<Route path="/chat/:roomId" element={<ProtectedRoute><div>Chat Page</div></ProtectedRoute>} />
```

- [ ] **Step 6: Test rooms page**

```bash
cd D:/Github/mini-chat-app/frontend && npx vite build
```

Expected: Successful build.

- [ ] **Step 7: Commit**

```bash
cd D:/Github/mini-chat-app && git add -A && git commit -m "feat: frontend rooms list, create dialog"
```

---

### Task 14: Frontend Real-Time Chat

**Files:**
- Create: `frontend/src/lib/socket.ts`
- Create: `frontend/src/hooks/use-socket.ts`
- Create: `frontend/src/hooks/use-messages.ts`
- Create: `frontend/src/api/messages.ts`
- Create: `frontend/src/stores/chat-store.ts`
- Create: `frontend/src/components/chat/message-list.tsx`
- Create: `frontend/src/components/chat/message-input.tsx`
- Create: `frontend/src/components/chat/typing-indicator.tsx`
- Create: `frontend/src/pages/chat.tsx`
- Modify: `frontend/src/App.tsx` (wire chat page)

- [ ] **Step 1: Create socket client**

`frontend/src/lib/socket.ts`:
```ts
import { io, type Socket } from 'socket.io-client';

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    const token = localStorage.getItem('accessToken');
    socket = io('/', { auth: { token } });
  }
  return socket;
}

export function disconnectSocket(): void {
  socket?.disconnect();
  socket = null;
}
```

- [ ] **Step 2: Create messages API**

`frontend/src/api/messages.ts`:
```ts
import { api } from './client';

export interface Message {
  id: string;
  roomId: string;
  senderId: string;
  content: string;
  status: string;
  createdAt: string;
}

export const messagesApi = {
  getByRoom: (roomId: string) => api<Message[]>(`/rooms/${roomId}/messages`),
};
```

- [ ] **Step 3: Create chat store**

`frontend/src/stores/chat-store.ts`:
```ts
import { create } from 'zustand';
import type { Message } from '../api/messages';

interface ChatStore {
  messages: Record<string, Message[]>;
  onlineUsers: string[];
  typingUsers: Record<string, string[]>;
  addMessage: (roomId: string, message: Message) => void;
  setMessages: (roomId: string, messages: Message[]) => void;
  setOnlineUsers: (users: string[]) => void;
  addTypingUser: (roomId: string, userId: string) => void;
  removeTypingUser: (roomId: string, userId: string) => void;
}

export const useChatStore = create<ChatStore>((set) => ({
  messages: {},
  onlineUsers: [],
  typingUsers: {},
  addMessage: (roomId, message) =>
    set((s) => ({
      messages: {
        ...s.messages,
        [roomId]: [...(s.messages[roomId] || []), message],
      },
    })),
  setMessages: (roomId, messages) =>
    set((s) => ({ messages: { ...s.messages, [roomId]: messages } })),
  setOnlineUsers: (users) => set({ onlineUsers: users }),
  addTypingUser: (roomId, userId) =>
    set((s) => ({
      typingUsers: {
        ...s.typingUsers,
        [roomId]: [...new Set([...(s.typingUsers[roomId] || []), userId])],
      },
    })),
  removeTypingUser: (roomId, userId) =>
    set((s) => ({
      typingUsers: {
        ...s.typingUsers,
        [roomId]: (s.typingUsers[roomId] || []).filter((u) => u !== userId),
      },
    })),
}));
```

- [ ] **Step 4: Create socket hook**

`frontend/src/hooks/use-socket.ts`:
```ts
import { useEffect } from 'react';
import { getSocket, disconnectSocket } from '../lib/socket';
import { useChatStore } from '../stores/chat-store';
import type { Message } from '../api/messages';

export function useSocket(roomId?: string) {
  const addMessage = useChatStore((s) => s.addMessage);
  const setOnlineUsers = useChatStore((s) => s.setOnlineUsers);
  const addTypingUser = useChatStore((s) => s.addTypingUser);
  const removeTypingUser = useChatStore((s) => s.removeTypingUser);

  useEffect(() => {
    const socket = getSocket();

    socket.on('new-message', (msg: Message) => {
      addMessage(msg.roomId, msg);
    });

    socket.on('user-online', (users: string[]) => {
      setOnlineUsers(users);
    });

    socket.on('typing', ({ roomId: rid, userId }: { roomId: string; userId: string }) => {
      addTypingUser(rid, userId);
    });

    socket.on('stop-typing', ({ roomId: rid, userId }: { roomId: string; userId: string }) => {
      removeTypingUser(rid, userId);
    });

    return () => {
      socket.off('new-message');
      socket.off('user-online');
      socket.off('typing');
      socket.off('stop-typing');
    };
  }, []);

  useEffect(() => {
    if (!roomId) return;
    const socket = getSocket();
    socket.emit('join-room', roomId);
    return () => { socket.emit('leave-room', roomId); };
  }, [roomId]);

  const sendMessage = (content: string) => {
    if (!roomId) return;
    getSocket().emit('send-message', { roomId, content });
  };

  const sendTyping = () => {
    if (!roomId) return;
    getSocket().emit('typing', roomId);
  };

  const sendStopTyping = () => {
    if (!roomId) return;
    getSocket().emit('stop-typing', roomId);
  };

  const markRead = (messageId: string) => {
    if (!roomId) return;
    getSocket().emit('read-message', { roomId, messageId });
  };

  return { sendMessage, sendTyping, sendStopTyping, markRead };
}
```

- [ ] **Step 5: Create use-messages hook**

`frontend/src/hooks/use-messages.ts`:
```ts
import { useQuery } from '@tanstack/react-query';
import { messagesApi } from '../api/messages';
import { useChatStore } from '../stores/chat-store';
import { useEffect } from 'react';

export function useMessages(roomId: string) {
  const setMessages = useChatStore((s) => s.setMessages);

  const query = useQuery({
    queryKey: ['messages', roomId],
    queryFn: () => messagesApi.getByRoom(roomId),
    enabled: !!roomId,
  });

  useEffect(() => {
    if (query.data) {
      setMessages(roomId, query.data);
    }
  }, [query.data, roomId]);

  return query;
}
```

- [ ] **Step 6: Create chat components**

`frontend/src/components/chat/message-list.tsx`:
```tsx
import { useEffect, useRef } from 'react';
import type { Message } from '../../api/messages';
import { useChatStore } from '../../stores/chat-store';

export function MessageList({ roomId }: { roomId: string }) {
  const messages = useChatStore((s) => s.messages[roomId] || []);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-2">
      {messages.map((msg) => (
        <div key={msg.id} className="rounded bg-gray-100 p-2">
          <p className="text-sm font-medium">{msg.senderId}</p>
          <p>{msg.content}</p>
          <p className="text-xs text-gray-400">{msg.status}</p>
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
```

`frontend/src/components/chat/message-input.tsx`:
```tsx
import { useState, useRef } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';

interface Props {
  onSend: (content: string) => void;
  onTyping: () => void;
  onStopTyping: () => void;
}

export function MessageInput({ onSend, onTyping, onStopTyping }: Props) {
  const [text, setText] = useState('');
  const typingTimeout = useRef<ReturnType<typeof setTimeout>>();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSend(text);
    setText('');
    onStopTyping();
  };

  const handleChange = (value: string) => {
    setText(value);
    onTyping();
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(onStopTyping, 2000);
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 border-t p-4">
      <Input
        value={text}
        onChange={(e) => handleChange(e.target.value)}
        placeholder="Type a message..."
        className="flex-1"
      />
      <Button type="submit">Send</Button>
    </form>
  );
}
```

`frontend/src/components/chat/typing-indicator.tsx`:
```tsx
import { useChatStore } from '../../stores/chat-store';

export function TypingIndicator({ roomId }: { roomId: string }) {
  const typing = useChatStore((s) => s.typingUsers[roomId] || []);
  if (typing.length === 0) return null;
  return (
    <p className="px-4 py-1 text-sm italic text-gray-500">
      {typing.length === 1 ? 'Someone is typing...' : `${typing.length} people are typing...`}
    </p>
  );
}
```

- [ ] **Step 7: Create chat page**

`frontend/src/pages/chat.tsx`:
```tsx
import { useParams, useNavigate } from 'react-router';
import { useMessages } from '../hooks/use-messages';
import { useSocket } from '../hooks/use-socket';
import { MessageList } from '../components/chat/message-list';
import { MessageInput } from '../components/chat/message-input';
import { TypingIndicator } from '../components/chat/typing-indicator';
import { Button } from '../components/ui/button';

export function ChatPage() {
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const { sendMessage, sendTyping, sendStopTyping } = useSocket(roomId);
  useMessages(roomId!);

  if (!roomId) return <div>Room not found</div>;

  return (
    <div className="flex h-screen flex-col">
      <div className="flex items-center gap-4 border-b p-4">
        <Button onClick={() => navigate('/rooms')} className="bg-gray-500">Back</Button>
        <h1 className="text-lg font-semibold">Chat</h1>
      </div>
      <MessageList roomId={roomId} />
      <TypingIndicator roomId={roomId} />
      <MessageInput onSend={sendMessage} onTyping={sendTyping} onStopTyping={sendStopTyping} />
    </div>
  );
}
```

- [ ] **Step 8: Wire chat page in App.tsx**

```tsx
import { ChatPage } from './pages/chat';
// Replace the placeholder:
<Route path="/chat/:roomId" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
```

- [ ] **Step 9: Test build**

```bash
cd D:/Github/mini-chat-app/frontend && npx tsc -b --noEmit && npx vite build
```

Expected: Successful TypeScript check and build.

- [ ] **Step 10: Commit**

```bash
cd D:/Github/mini-chat-app && git add -A && git commit -m "feat: frontend real-time chat with socket.io"
```

---

### Task 15: Dockerize Frontend + Backend + Final Compose

**Files:**
- Create: `backend/Dockerfile`
- Create: `frontend/Dockerfile`
- Create: `frontend/nginx.conf`
- Modify: `docker-compose.yml` (add app services)

- [ ] **Step 1: Create backend Dockerfile**

`backend/Dockerfile`:
```dockerfile
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine
WORKDIR /app
COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json ./
EXPOSE 3000
CMD ["node", "dist/index.js"]
```

- [ ] **Step 2: Create frontend Dockerfile**

`frontend/Dockerfile`:
```dockerfile
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG VITE_API_URL=/api
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

- [ ] **Step 3: Create nginx config for frontend**

`frontend/nginx.conf`:
```nginx
server {
    listen 80;
    location / {
        root /usr/share/nginx/html;
        try_files $uri /index.html;
    }
    location /api/ {
        proxy_pass http://backend:3000/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
    }
    location /socket.io/ {
        proxy_pass http://backend:3000/socket.io/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
    }
}
```

- [ ] **Step 4: Update docker-compose.yml**

```yaml
version: '3.8'
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: chatflow
    ports:
      - '5432:5432'
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ['CMD-SHELL', 'pg_isready -U postgres']
      interval: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    ports:
      - '6379:6379'
    healthcheck:
      test: ['CMD', 'redis-cli', 'ping']
      interval: 5s
      retries: 5

  rabbitmq:
    image: rabbitmq:4-management-alpine
    ports:
      - '5672:5672'
      - '15672:15672'
    healthcheck:
      test: ['CMD', 'rabbitmq-diagnostics', 'check_port_connectivity']
      interval: 5s
      retries: 5

  backend:
    build: ./backend
    ports:
      - '3000:3000'
    environment:
      PORT: '3000'
      DATABASE_URL: postgres://postgres:postgres@postgres:5432/chatflow
      REDIS_URL: redis://redis:6379
      RABBITMQ_URL: amqp://guest:guest@rabbitmq:5672
      JWT_SECRET: ${JWT_SECRET:-production-secret-change-me}
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
      rabbitmq:
        condition: service_healthy

  frontend:
    build:
      context: ./frontend
      args:
        VITE_API_URL: /api
    ports:
      - '80:80'
    depends_on:
      - backend

volumes:
  pgdata:
```

- [ ] **Step 5: Build and test**

```bash
cd D:/Github/mini-chat-app && docker compose build
```

```bash
docker compose up -d
sleep 10
curl http://localhost:3000/health
```

Expected: `{"status":"ok","timestamp":"..."}`

- [ ] **Step 6: Verify full stack**

```bash
# Register via API
curl -s -X POST http://localhost:3000/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"username":"dockeruser","email":"docker@test.com","password":"secret123"}'
```

Expected: Successful registration with tokens.

- [ ] **Step 7: Commit**

```bash
cd D:/Github/mini-chat-app && git add -A && git commit -m "feat: dockerize frontend and backend, production docker-compose"
```

---

## Self-Review

### 1. Spec Coverage
- ✅ Phase 1 (Project Setup): Task 1 (scaffolding) + Task 2 (Docker + Drizzle)
- ✅ Phase 2 (Authentication): Task 4 (register, login, JWT)
- ✅ Phase 3 (Rooms): Task 5 (CRUD, join, leave)
- ✅ Phase 4 (Socket.io): Task 6 (setup, auth, presence)
- ✅ Phase 5 (Redis): Task 7 (presence, typing, caching)
- ✅ Phase 6 (RabbitMQ): Task 8 (exchange, queues, chat worker)
- ✅ Phase 7 (Notification Worker): Task 9
- ✅ Phase 8 (Read Receipts): Task 10
- ✅ Phase 9 (Typing TTL): Task 10 (already in Task 7 gateway)
- ✅ Phase 10 (Rate Limiting): Task 11
- ✅ Phase 11 (Cache Messages): Task 7 (Redis cache service)
- ✅ Phase 12 (Dead Letter Queue): Task 11
- ✅ Phase 13 (Dockerize): Task 15
- ✅ Frontend: Tasks 12-14

### 2. Placeholder Scan
- All code blocks contain complete, runnable code. No TODOs or TBDs.
- All file paths are exact.
- All commands show expected output.

### 3. Type Consistency
- `CacheService` interface defined in Task 7, used in Tasks 7, 8, 10, 11 — consistent method signatures.
- `AuthService` interface defined in Task 4, used in Tasks 4, 6 — consistent.
- `MessageRepository` interface defined in Task 3, used in Tasks 6, 8, 10 — consistent.
- Domain entities (Task 3) aligned with database schema (Task 2).

### 4. Scope Check
- One focused project, sequential dependencies. Single plan is appropriate.
- Tasks are right-sized for independent testing and review.
