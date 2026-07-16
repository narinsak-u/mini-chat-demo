import { pgTable, uuid, text, timestamp, varchar, boolean, pgEnum } from 'drizzle-orm/pg-core';

/** Room type enum: direct (1-to-1 chat) or group (multi-user room). */
export const roomTypeEnum = pgEnum('room_type', ['direct', 'group']);

/** Registered users. */
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  /** Unique display name, 3-50 characters. */
  username: varchar('username', { length: 50 }).unique().notNull(),
  email: varchar('email', { length: 255 }).unique().notNull(),
  /** bcrypt hash of the user's password. */
  passwordHash: text('password_hash').notNull(),
  /** Optional avatar URL. */
  avatar: text('avatar'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

/** Chat rooms — users must be members to send/receive messages. */
export const rooms = pgTable('rooms', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 100 }).notNull(),
  type: roomTypeEnum('type').notNull().default('group'),
  /** The user who created this room (nullable for system rooms). */
  createdBy: uuid('created_by').references(() => users.id),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

/** Many-to-many: which users belong to which rooms. */
export const roomMembers = pgTable('room_members', {
  roomId: uuid('room_id').references(() => rooms.id).notNull(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  joinedAt: timestamp('joined_at').defaultNow().notNull(),
});

/** Chat messages — persisted in PostgreSQL after passing through RabbitMQ. */
export const messages = pgTable('messages', {
  id: uuid('id').primaryKey().defaultRandom(),
  roomId: uuid('room_id').references(() => rooms.id).notNull(),
  senderId: uuid('sender_id').references(() => users.id).notNull(),
  content: text('content').notNull(),
  /** Delivery status: sent → delivered → read. */
  status: varchar('status', { length: 20 }).default('sent').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

/** User notifications (new messages, mentions, system alerts). */
export const notifications = pgTable('notifications', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  type: varchar('type', { length: 50 }).notNull(),
  message: text('message').notNull(),
  read: boolean('read').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
