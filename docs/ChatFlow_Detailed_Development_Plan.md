# ChatFlow - Detailed Development Plan

## Overview

A production-style real-time chat application using **React +
Express.js + TypeScript + Clean Architecture + PostgreSQL + Drizzle +
Redis + RabbitMQ + Socket.io**.

## Goals

-   Learn Clean Architecture
-   Event-driven architecture
-   RabbitMQ producer/consumer
-   Redis caching, presence and rate limiting
-   Real-time communication with Socket.io
-   Dockerized development

## Tech Stack

### Frontend

-   React
-   Vite
-   Tailwind CSS
-   Socket.io Client
-   React Query
-   Zustand

### Backend

-   Express.js
-   TypeScript
-   PostgreSQL
-   Drizzle ORM
-   Redis
-   RabbitMQ
-   Socket.io
-   JWT
-   Docker

## High-Level Architecture

``` text
React Client
      │
Socket.io Client
      │
────────────────────────────────────
Express API
────────────────────────────────────
Presentation
  Controllers
  Routes
  Socket Gateway
────────────────────────────────────
Application
  Use Cases
  DTOs
  Interfaces
────────────────────────────────────
Domain
  Entities
  Repository Interfaces
  Business Rules
────────────────────────────────────
Infrastructure
  PostgreSQL
  Redis
  RabbitMQ
  Socket.io
  Drizzle
  Workers
```

## Clean Architecture

    src/
     ├── domain
     ├── application
     ├── infrastructure
     └── presentation

### Domain

-   Entities: User, Room, Message, Notification
-   Repository Interfaces
-   Pure business rules

### Application

-   Register
-   Login
-   CreateRoom
-   JoinRoom
-   LeaveRoom
-   SendMessage
-   GetMessages
-   Interfaces:
    -   CacheService
    -   EventPublisher
    -   SocketEmitter

### Infrastructure

-   Drizzle repositories
-   Redis service
-   RabbitMQ publisher/consumer
-   Socket gateway
-   Workers

### Presentation

-   Controllers
-   Routes
-   Middlewares
-   Validators
-   Socket handlers

## Folder Structure

``` text
src/
├── domain/
│   ├── entities/
│   ├── repositories/
│   └── services/
├── application/
│   ├── usecases/
│   ├── interfaces/
│   └── dtos/
├── infrastructure/
│   ├── database/
│   ├── repositories/
│   ├── redis/
│   ├── rabbitmq/
│   ├── socket/
│   └── workers/
├── presentation/
│   ├── controllers/
│   ├── routes/
│   ├── middlewares/
│   └── socket/
├── shared/
├── config/
└── tests/
```

## Database Schema

### users

-   id
-   username
-   email
-   passwordHash
-   avatar
-   createdAt

### rooms

-   id
-   name
-   type
-   createdBy
-   createdAt

### room_members

-   roomId
-   userId
-   joinedAt

### messages

-   id
-   roomId
-   senderId
-   content
-   status (sending/sent/delivered/read)
-   createdAt

### notifications

-   id
-   userId
-   type
-   message
-   read
-   createdAt

## RabbitMQ

Exchange: - chat.exchange

Queues: - chat.message - notification.send - audit.logs - dead-letter

Routing Keys: - chat.send - notification - audit

Flow:

``` text
Client
 ↓
Socket Gateway
 ↓
RabbitMQ
 ↓
Chat Worker
 ↓
PostgreSQL
 ↓
Redis Cache
 ↓
Socket Broadcast
```

## Redis

Keys: - online:user:{id} - typing:room:{id} - chat:recent:{roomId} -
unread:{roomId}:{userId} - rate-limit:user:{id}

Uses: - Online presence - Typing indicator - Recent message cache - Rate
limiting - Unread counters

## REST APIs

### Auth

-   POST /auth/register
-   POST /auth/login
-   POST /auth/refresh
-   POST /auth/logout

### Rooms

-   GET /rooms
-   POST /rooms
-   GET /rooms/:id
-   POST /rooms/:id/join
-   POST /rooms/:id/leave

### Messages

-   GET /rooms/:id/messages

### Notifications

-   GET /notifications
-   PATCH /notifications/:id/read

## Socket Events

Client: - connection - disconnect - join-room - leave-room -
send-message - typing - stop-typing - read-message

Server: - connected - new-message - user-online - user-offline -
typing - message-read - notification

# Development Roadmap

## Phase 1 - Project Setup

-   Express + TypeScript
-   ESLint + Prettier
-   Docker Compose
-   PostgreSQL
-   Redis
-   RabbitMQ
-   Drizzle
-   Health endpoint

Deliverable: GET /health =\> OK

## Phase 2 - Authentication

-   Register
-   Login
-   JWT
-   Refresh Token
-   Password hashing

## Phase 3 - Rooms

-   CRUD rooms
-   Join
-   Leave

## Phase 4 - Socket.io

-   Authentication
-   Connection
-   Presence
-   Room subscription

## Phase 5 - Redis

-   Online users
-   Typing indicator
-   Recent message cache

## Phase 6 - RabbitMQ

-   Publish message event
-   Chat worker
-   Save message
-   Broadcast message

## Phase 7 - Notification Worker

-   Notification queue
-   Store notifications

## Phase 8

-   Read receipts

## Phase 9

-   Typing indicator with TTL

## Phase 10

-   Rate limiting

## Phase 11

-   Cache recent messages

## Phase 12

-   Dead Letter Queue
-   Retry mechanism

## Phase 13

-   Dockerize frontend/backend/services

# AI Coding Agent Workflow

For every phase:

1.  Define interfaces first.
2.  Implement Domain.
3.  Implement Use Cases.
4.  Add unit tests.
5.  Implement infrastructure adapters.
6.  Wire dependencies.
7.  Expose REST/WebSocket endpoints.
8.  Add integration tests.
9.  Review before continuing.

**Never ask the AI to generate the entire application in one prompt.**
Build one phase at a time and ensure each phase is fully tested before
proceeding.
