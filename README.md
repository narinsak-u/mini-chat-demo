# ChatFlow

Real-time chat application built with React + Express + TypeScript following Clean Architecture.

## Architecture

```
React Client
     │
Socket.io Client
     │
────────────────────────────────────
Express API (port 3000)
────────────────────────────────────
Presentation        Routes → Controllers → Middleware (auth, rate-limit)
Application         Use Cases → DTOs → Interfaces
Domain              Entities → Repository Interfaces (pure business logic)
Infrastructure      PostgreSQL (Drizzle) → Redis → RabbitMQ → Socket.io → Workers
```

**Stack:** React 19, Vite 8, Tailwind CSS 4, Socket.io 4 (frontend) / Express 5, TypeScript 6, PostgreSQL 16, Drizzle ORM, Redis 7, RabbitMQ 4, JWT, bcrypt (backend).

## Quick Start

### 1. Infrastructure

```bash
docker compose up -d
```

Starts PostgreSQL (5432), Redis (6379), RabbitMQ (5672, 15672 management UI).

### 2. Backend

```bash
cd backend
npm install
npx tsx src/index.ts
```

Server starts on `http://localhost:3000` with workers (chat, notification, dead-letter).

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Dev server starts on `http://localhost:5173` with proxy to backend on `/socket.io`.

### 4. Create Tables

```bash
cd backend
npx drizzle-kit push
```

## Project Structure

```
backend/src/
├── config/           Environment variables
├── domain/           Entities + Repository interfaces (pure logic, no imports)
│   ├── entities/     User, Room, Message, Notification
│   └── repositories/ Interface contracts
├── application/      Use cases + DTOs + Application interfaces
│   ├── usecases/     Auth (register/login/refresh), Rooms, Messages
│   ├── interfaces/   AuthService, CacheService, EventPublisher, SocketEmitter
│   └── dtos/         Request/response shapes
├── infrastructure/   Adapters for external systems
│   ├── database/     Drizzle ORM setup + schema
│   ├── repositories/ Drizzle implementations of domain contracts
│   ├── auth/         JWT + bcrypt
│   ├── redis/        Connection + cache service
│   ├── rabbitmq/     Connection + publisher
│   ├── socket/       Socket.io gateway + auth middleware
│   └── workers/      Chat worker, Notification worker, Dead-letter worker
├── presentation/     Express layer
│   ├── controllers/  Auth, Room, Notification
│   ├── routes/       Express routers
│   ├── middlewares/  Auth, Rate limiter, Error handler
│   └── validators/   Request validation
└── shared/           AppError classes

frontend/src/
├── api/              HTTP clients (auth, rooms, messages)
├── stores/           Zustand stores (auth, chat)
├── hooks/            React Query + socket hooks
├── components/       UI components (auth, chat, rooms, ui)
├── pages/            Route pages (login, register, rooms, chat)
├── lib/              Socket.io client singleton
├── App.tsx           Router + QueryClientProvider
└── main.tsx          Entry point
```

## REST API

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/auth/register` | No | Register new user |
| POST | `/auth/login` | No | Login |
| POST | `/auth/refresh` | No | Refresh access token |
| GET | `/rooms` | Yes | List user's rooms |
| POST | `/rooms` | Yes | Create room |
| GET | `/rooms/:id` | Yes | Get room by ID |
| POST | `/rooms/:id/join` | Yes | Join room |
| POST | `/rooms/:id/leave` | Yes | Leave room |
| GET | `/rooms/:id/messages` | Yes | Get room messages |
| GET | `/notifications` | Yes | List notifications |
| PATCH | `/notifications/:id/read` | Yes | Mark notification read |
| GET | `/health` | No | Health check |

## Socket Events

### Client → Server
| Event | Payload | Description |
|-------|---------|-------------|
| `join-room` | `roomId: string` | Subscribe to room |
| `leave-room` | `roomId: string` | Unsubscribe from room |
| `send-message` | `{ roomId, content }` | Send message |
| `typing` | `roomId: string` | User is typing |
| `stop-typing` | `roomId: string` | User stopped typing |
| `read-message` | `{ roomId, messageId }` | Mark message read |

### Server → Client
| Event | Payload | Description |
|-------|---------|-------------|
| `new-message` | `Message` | New message in room |
| `user-online` | `string[]` | Online user IDs |
| `typing` | `{ roomId, userId }` | User typing |
| `stop-typing` | `{ roomId, userId }` | User stopped |
| `message-read` | `{ messageId, userId, roomId }` | Message read |
| `notification` | `Notification` | User notification |

## Message Flow

```
Client                    Server                    RabbitMQ              Worker            DB
  │                         │                         │                     │               │
  │──send-message──────────>│                         │                     │               │
  │                         │──publish chat.send─────>│                     │               │
  │<──new-message (optim.)──│                         │                     │               │
  │                         │                         │──consume───────────>│               │
  │                         │                         │                     │──INSERT──────>│
  │                         │                         │                     │<──saved───────│
  │                         │                         │                     │──ack──────────│
```

## Development Workflow

### Clean Architecture Rules

- **Domain** imports nothing from outside the domain layer
- **Application** imports only domain interfaces and DTOs
- **Infrastructure** implements application interfaces
- **Presentation** wires infrastructure into application use cases

### Adding a Feature

1. Define entity + repository interface in `domain/`
2. Create use case + DTO in `application/`
3. Implement repository in `infrastructure/`
4. Create controller + routes + validators in `presentation/`
5. Wire dependencies in `src/index.ts`

### Testing (when configured)

```bash
# Run all tests
cd backend && npx vitest
# Single test
npx vitest run path/to/test.spec.ts
```

### Database Migrations

```bash
# Push schema changes (dev only — can drop data)
cd backend && npx drizzle-kit push

# Generate migration file (safer)
npx drizzle-kit generate

# Apply migrations
npx drizzle-kit migrate
```

## Environment Variables

Create `.env` in `backend/`:

```env
PORT=3000
DATABASE_URL=postgres://postgres:postgres@localhost:5432/chatflow
REDIS_URL=redis://localhost:6379
RABBITMQ_URL=amqp://guest:guest@localhost:5672
JWT_SECRET=your-secret-here
```

Defaults are suitable for local dev with Docker Compose.

## Docker (Production)

```bash
docker compose -f docker-compose.yml build
docker compose up -d
```

Frontend served on port 80 via nginx, backend on port 3000. Nginx proxies `/api/` and `/socket.io/` to the backend service.
