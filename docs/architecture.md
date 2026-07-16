# ChatFlow Backend Architecture

## Overview

ChatFlow uses **Clean Architecture** with four layers, each with strict dependency rules. The system is **functional** — no classes, no global state. All dependencies are injected at the composition root (`src/index.ts`).

```
                    ┌──────────────────────────────────┐
                    │         Presentation             │
                    │  (Routes → Controllers → MW)     │
                    │       depends on: Application    │
                    └──────────────┬───────────────────┘
                                   │ calls
                    ┌──────────────▼───────────────────┐
                    │          Application              │
                    │  (Use Cases → DTOs → Interfaces)  │
                    │       depends on: Domain          │
                    └──────────────┬───────────────────┘
                                   │ implements
                    ┌──────────────▼───────────────────┐
                    │           Domain                  │
                    │  (Entities → Repository Ifaces)   │
                    │       depends on: nothing         │
                    └──────────────┬───────────────────┘
                                   │ implements
                    ┌──────────────▼───────────────────┐
                    │        Infrastructure             │
                    │  (DB → Redis → RMQ → Socket.io)   │
                    │       depends on: Domain + App    │
                    └──────────────────────────────────┘
```

### Dependency Rule

Dependencies point **inward**:
- **Domain** depends on **nothing** (pure TypeScript interfaces)
- **Application** depends on **Domain** interfaces only
- **Infrastructure** implements Domain + Application interfaces
- **Presentation** depends on **Application** use cases

No inner layer ever imports from an outer layer.

---

## Layer 1: Domain (`src/domain/`)

**Purpose:** Pure business logic. No framework, no database, no I/O.

### Structure

```
domain/
├── entities/          Data shapes the system works with
│   ├── user.ts        User { id, username, email, passwordHash, avatar, createdAt }
│   ├── room.ts        Room { id, name, type, createdBy, createdAt }
│   ├── message.ts     Message { id, roomId, senderId, content, status, createdAt }
│   └── notification.ts Notification { id, userId, type, message, read, createdAt }
│
└── repositories/     Contracts for data access (interfaces only)
    ├── user-repository.ts
    ├── room-repository.ts
    ├── message-repository.ts
    └── notification-repository.ts
```

### Entities

Each entity is a plain TypeScript interface. They define the shape of data flowing through the system. No methods, no logic — just types.

```ts
export interface Message {
  id: string;
  roomId: string;
  senderId: string;
  content: string;
  status: MessageStatus;  // 'sending' | 'sent' | 'delivered' | 'read'
  createdAt: Date;
}
```

### Repository Interfaces

Repository interfaces define **what** the system needs from storage, not **how** it's stored. The application layer codes against these interfaces, never against a concrete database implementation.

```ts
export interface RoomRepository {
  findById(id: string): Promise<Room | null>;
  findByUserId(userId: string): Promise<Room[]>;
  create(data: { name: string; type: string; createdBy: string }): Promise<Room>;
  addMember(roomId: string, userId: string): Promise<void>;
  removeMember(roomId: string, userId: string): Promise<void>;
  isMember(roomId: string, userId: string): Promise<boolean>;
}
```

---

## Layer 2: Application (`src/application/`)

**Purpose:** Orchestrate business operations. Each use case is a single pure function.

### Structure

```
application/
├── interfaces/       Contracts for infrastructure services
│   ├── auth-service.ts       Password hashing + JWT
│   ├── cache-service.ts      Key-value storage (Redis)
│   ├── event-publisher.ts    Async messaging (RabbitMQ)
│   └── socket-emitter.ts     Real-time events (Socket.io)
│
├── usecases/         One function per operation
│   ├── auth/         register, login, refresh-token
│   ├── room/         create, join, leave, list
│   └── message/      send, get-messages
│
└── dtos/             Request/response shapes
    ├── auth.ts       RegisterDTO, LoginDTO, AuthResponse
    ├── room.ts       CreateRoomDTO, RoomResponse
    └── message.ts    SendMessageDTO, MessageResponse
```

### How Use Cases Work

Each use case is a plain async function that:
1. Takes dependencies as the first parameters
2. Takes the input DTO/params as the last parameter(s)
3. Returns a result or throws an `AppError`

```ts
export async function registerUser(
  userRepo: UserRepository,    // injected dependency
  authService: AuthService,    // injected dependency
  dto: RegisterDTO,            // input
): Promise<AuthResponse> {     // output
  const existing = await userRepo.findByEmail(dto.email);
  if (existing) throw new ValidationError('Email already in use');
  // ...hash, create, generate tokens...
  return { user, accessToken, refreshToken };
}
```

### Application Interfaces

These are the **ports** that infrastructure adapters implement:

| Interface | Purpose | Adapter |
|-----------|---------|---------|
| `AuthService` | Password hashing + JWT tokens | `createJwtAuthService()` |
| `CacheService` | Key-value store with TTL + sets | `createRedisCacheService()` |
| `EventPublisher` | Publish messages to a queue | `createRabbitPublisher()` |
| `SocketEmitter` | Send real-time events to clients | `createSocketGateway()` |

---

## Layer 3: Infrastructure (`src/infrastructure/`)

**Purpose:** Adapters that implement the application interfaces. Each adapter is a factory function that returns an object matching the interface.

### Structure

```
infrastructure/
├── database/               Drizzle ORM + PostgreSQL
│   ├── connection.ts       Connection pool (singleton)
│   └── schema.ts           Table definitions
│
├── auth/
│   └── jwt-auth.ts         JWT + bcrypt → AuthService
│
├── redis/
│   ├── connection.ts       Redis client (singleton)
│   └── redis-cache.ts      Redis → CacheService
│
├── rabbitmq/
│   ├── connection.ts       Channel + exchange/queue declaration
│   └── publisher.ts        RabbitMQ → EventPublisher
│
├── repositories/           Drizzle → Domain repositories
│   ├── drizzle-user-repo.ts
│   ├── drizzle-room-repo.ts
│   ├── drizzle-message-repo.ts
│   └── drizzle-notification-repo.ts
│
├── socket/
│   ├── auth-middleware.ts  JWT validation for socket connections
│   └── gateway.ts          Socket.io → SocketEmitter + event handlers
│
└── workers/
    ├── chat-worker.ts       Consumes chat.message queue → DB
    ├── notification-worker.ts Consumes notification.send queue
    └── dead-letter-worker.ts Logs failed messages
```

### Adapter Pattern

Every adapter is a factory function that closes over its dependencies and returns an object matching the interface:

```ts
// infrastructure/repositories/drizzle-user-repo.ts
export function createDrizzleUserRepository(db: PostgresJsDatabase<any>): UserRepository {
  return {
    async findById(id: string): Promise<User | null> {
      const result = await db.select().from(users).where(eq(users.id, id));
      return result[0] || null;
    },
    // ...
  };
}
```

### Database Schema

Five tables, defined with Drizzle ORM:

```
users
├── id: UUID (PK, default random)
├── username: VARCHAR(50) (unique)
├── email: VARCHAR(255) (unique)
├── password_hash: TEXT
├── avatar: TEXT (nullable)
└── created_at: TIMESTAMP

rooms
├── id: UUID (PK, default random)
├── name: VARCHAR(100)
├── type: ENUM('direct', 'group')
├── created_by: UUID → users.id (nullable)
└── created_at: TIMESTAMP

room_members
├── room_id: UUID → rooms.id
├── user_id: UUID → users.id
└── joined_at: TIMESTAMP

messages
├── id: UUID (PK, default random)
├── room_id: UUID → rooms.id
├── sender_id: UUID → users.id
├── content: TEXT
├── status: VARCHAR(20) → 'sent' | 'delivered' | 'read'
└── created_at: TIMESTAMP

notifications
├── id: UUID (PK, default random)
├── user_id: UUID → users.id
├── type: VARCHAR(50)
├── message: TEXT
├── read: BOOLEAN
└── created_at: TIMESTAMP
```

### Redis Key Patterns

| Key | Purpose | TTL |
|-----|---------|-----|
| `online:users` | Set of online user IDs | — |
| `online:user:{id}` | Presence heartbeat | 120s |
| `typing:room:{id}:{userId}` | Typing indicator | 5s |
| `chat:recent:{roomId}` | Recent message cache | 300s |
| `rate-limit:user:{id}` | Rate limit counter | 60s |

### RabbitMQ Topology

```
Exchange: chat.exchange (direct, durable)

Queues:
  chat.message      → routing key: "chat.send"     → consumer: chat-worker
  notification.send → routing key: "notification"   → consumer: notification-worker
  dead-letter       → (unbound, receives nacked messages)
```

---

## Layer 4: Presentation (`src/presentation/`)

**Purpose:** HTTP interface. Routes → Controller handlers → Middleware.

### Structure

```
presentation/
├── controllers/       Request handlers (thin — validate, call use case, respond)
│   ├── auth-controller.ts
│   ├── room-controller.ts
│   └── notification-controller.ts
│
├── routes/            Express Router setup
│   ├── auth.ts
│   ├── room.ts
│   └── notification.ts
│
├── middlewares/
│   ├── auth-middleware.ts   JWT Bearer token validation
│   ├── rate-limiter.ts      Redis-backed sliding window
│   └── error-handler.ts     Global error → JSON response
│
└── validators/        Request body validation
    ├── auth.ts
    └── room.ts
```

### Controller Pattern

Controllers are factory functions returning handler objects. Each handler:
1. Validates the request body
2. Calls the use case function
3. Sends the JSON response
4. Passes errors to `next(err)`

```ts
export function createAuthController(userRepo: UserRepository, authService: AuthService) {
  return {
    registerHandler: async (req, res, next) => {
      try {
        validateRegister(req.body);
        const result = await registerUser(userRepo, authService, req.body);
        res.status(201).json(result);
      } catch (err) { next(err); }
    },
    // ...
  };
}
```

### Middleware Pipeline

```
Request
  │
  ▼
rateLimiter          ← Redis-based, keyed by userId or IP
  │
  ▼
authMiddleware       ← Only on protected routes (/rooms, /notifications)
  │                     Sets req.userId from JWT payload
  ▼
controller handler   ← Thin — calls use case → responds
  │
  ▼
errorHandler         ← Global — catches AppError → JSON { error, statusCode }
```

### REST API

| Method | Path | Auth | Rate Limited | Description |
|--------|------|------|-------------|-------------|
| POST | `/auth/register` | No | Yes | Create account |
| POST | `/auth/login` | No | Yes | Log in |
| POST | `/auth/refresh` | No | Yes | Refresh tokens |
| GET | `/rooms` | Yes | Yes | List user's rooms |
| POST | `/rooms` | Yes | Yes | Create room |
| GET | `/rooms/:id` | Yes | Yes | Get room details |
| POST | `/rooms/:id/join` | Yes | Yes | Join room |
| POST | `/rooms/:id/leave` | Yes | Yes | Leave room |
| GET | `/rooms/:id/messages` | Yes | No | Get message history |
| GET | `/notifications` | Yes | No | List notifications |
| PATCH | `/notifications/:id/read` | Yes | No | Mark read |
| GET | `/health` | No | No | Health check |

---

## Composition Root (`src/index.ts`)

This is where everything gets wired together. No dependency injection framework — just function calls:

```ts
// ─── Infrastructure ────────────────────────────────────
const userRepo = createDrizzleUserRepository(db);
const authService = createJwtAuthService(env.JWT_SECRET);
const cache = createRedisCacheService();
const publisher = createRabbitPublisher();
const socketGateway = createSocketGateway(httpServer, authService, cache, publisher);

// ─── Middleware ────────────────────────────────────────
const authMiddleware = createAuthMiddleware(authService);
const rateLimiter = createRateLimiter(cache);

// ─── Routes ────────────────────────────────────────────
app.use('/auth', rateLimiter, createAuthRoutes(createAuthController(userRepo, authService)));
app.use('/rooms', authMiddleware, rateLimiter, createRoomRoutes(createRoomController(roomRepo)));

// ─── Workers ───────────────────────────────────────────
startChatWorker(messageRepo, cache);
startNotificationWorker(notificationRepo, socketGateway);
startDeadLetterWorker();
```

---

## Workflows

### 1. User Registration

```
Client                    Presentation              Application           Infrastructure
  │                          │                         │                      │
  │──POST /auth/register────>│                         │                      │
  │                          │                         │                      │
  │                          │ validateRegister()      │                      │
  │                          │                         │                      │
  │                          │──registerUser()────────>│                      │
  │                          │   (userRepo,            │                      │
  │                          │    authService,         │                      │
  │                          │    dto)                 │                      │
  │                          │                         │                      │
  │                          │                         │──userRepo           │
  │                          │                         │  .findByEmail()─────>│────SELECT───▶ DB
  │                          │                         │  .findByUsername()───>│────SELECT───▶ DB
  │                          │                         │                      │
  │                          │                         │──authService         │
  │                          │                         │  .hashPassword()─────>│────────────▶ bcrypt
  │                          │                         │                      │
  │                          │                         │──userRepo           │
  │                          │                         │  .create()──────────>│────INSERT───▶ DB
  │                          │                         │                      │
  │                          │                         │──authService         │
  │                          │                         │  .generateTokens()───>│────────────▶ JWT
  │                          │                         │                      │
  │                          │<──AuthResponse──────────│                      │
  │                          │                         │                      │
  │<──201 {user, tokens}─────│                         │                      │
```

### 2. Send Message (Full Flow)

```
Client                    Socket.io              RabbitMQ             Chat Worker           DB
  │                          │                      │                     │                │
  │──send-message───────────>│                      │                     │                │
  │   { roomId, content }    │                      │                     │                │
  │                          │                      │                     │                │
  │                          │ Validate content     │                     │                │
  │                          │ (1-5000 chars)       │                     │                │
  │                          │                      │                     │                │
  │                          │──publish────────────>│                     │                │
  │                          │   "chat.send"        │ chat.message        │                │
  │                          │                      │────────────────────>│                │
  │                          │                      │                     │                │
  │<──new-message (optim.)───│                      │                     │                │
  │   { id, content, status  │                      │                     │                │
  │     :"sent" }            │                      │                     │                │
  │                          │                      │                     │──messageRepo   │
  │                          │                      │                     │  .create()────>│──INSERT
  │                          │                      │                     │                │
  │                          │                      │                     │──cache.del()──▶│──Redis
  │                          │                      │                     │                │
  │                          │                      │                     │──ack──────────▶│──RMQ
  │                          │                      │                     │                │
  │                          │                      │  (on failure)       │                │
  │                          │                      │<────nack────────────│                │
  │                          │                      │  dead-letter queue   │                │
```

### 3. Authentication Flow (Socket Connection)

```
Client                             Socket.io                    AuthService
  │                                   │                             │
  │──connect()───────────────────────>│                             │
  │   { auth: { token: "jwt..." } }   │                             │
  │                                   │                             │
  │                                   │ socket auth middleware      │
  │                                   │──verifyToken(token)────────>│
  │                                   │                             │──JWT verify
  │                                   │<──{ userId } or null───────│
  │                                   │                             │
  │                                   │ (if null → disconnect)      │
  │                                   │                             │
  │                                   │ Cache: sadd online:users    │
  │                                   │ Cache: set online:user:{id} │
  │                                   │ Socket: join user:{id}      │
  │                                   │                             │
  │<──connected──────────────────────│                             │
  │                                   │                             │
  │<──user-online [userIds]───────────│                             │
```

### 4. Error Handling Flow

```
Controller                    Error Handler                Client
  │                              │                          │
  │ try {                        │                          │
  │   useCase()                  │                          │
  │ } catch (err) {              │                          │
  │   next(err)                  │                          │
  │ }                            │                          │
  │                              │                          │
  │────next(err)────────────────>│                          │
  │                              │                          │
  │                              │ instanceof AppError?     │
  │                              │   ├─ yes → res.status(   │
  │                              │   │   err.statusCode)    │
  │                              │   │   .json({ error:     │
  │                              │   │     err.message })   │
  │                              │   │                      │
  │                              │   └─ no → console.error  │
  │                              │        res.status(500)   │
  │                              │        .json({ error:    │
  │                              │          "Internal       │
  │                              │          server error"}) │
  │                              │                          │
  │                              │────JSON error response──>│
```

### 5. Online Presence Flow

```
Socket A connects           Socket.io                    Redis                     Socket B
  │                            │                          │                        │
  │──connect──────────────────>│                          │                        │
  │                            │──sadd "online:users"─────>│                        │
  │                            │──set "online:user:A"─────>│  (TTL: 120s)           │
  │                            │                          │                        │
  │                            │──smembers───────────────>│                        │
  │                            │<──["A"]                  │                        │
  │                            │                          │                        │
  │<──user-online ["A"]────────│                          │                        │
  │                            │                          │                        │
  │                            │                          │                        │
  │                            │   Socket B connects      │                        │
  │                            │                          │                        │
  │                            │<──connect────────────────│                        │
  │                            │──sadd "online:users"─────>│                        │
  │                            │                          │                        │
  │<──user-online ["A","B"]────│─────────────────────────────────────────────────────│
```

---

## Key Design Decisions

### Why Functional (no classes)?

- **Explicit dependencies** — every function takes its deps as parameters. No hidden `this`, no constructor injection.
- **Testable** — pass mocks directly, no mocking framework needed.
- **Tree-shakeable** — unused functions are dead code eliminated by the bundler.
- **Composable** — functions compose naturally without decorators or mixins.

### Why Clean Architecture?

- **Test the domain without infrastructure** — repository interfaces can be stubbed in milliseconds.
- **Swap infrastructure without touching business logic** — switch PostgreSQL to SQLite by writing one new adapter.
- **Onion dependency direction** — inner layers never break when outer layers change.

### Why RabbitMQ for messages?

- **Durability** — messages survive server crashes (persistent + durable queues).
- **Backpressure** — workers consume at their own pace; RabbitMQ buffers.
- **Dead-letter queue** — failed messages don't disappear, they go to `dead-letter` for inspection.
- **Decoupling** — the Socket.io gateway doesn't wait for the DB write; it publishes and forgets.

### Why Redis for presence?

- **TTL-based expiry** — stale entries auto-clean. No manual cleanup needed when a client abruptly disconnects.
- **Set operations** — `sadd`/`srem`/`smembers` are perfect for online user tracking.
- **Fast** — sub-millisecond reads for rate limiting and presence.
