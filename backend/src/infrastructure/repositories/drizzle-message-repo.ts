import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import type { MessageRepository } from '../../domain/repositories/message-repository.js';
import type { Message } from '../../domain/entities/message.js';
import { messages } from '../database/schema.js';
import { eq } from 'drizzle-orm';

/** Create a Drizzle (PostgreSQL) MessageRepository. Messages are sorted oldest-first for chat display. */
export function createDrizzleMessageRepository(db: PostgresJsDatabase<any>): MessageRepository {
  return {
    async findById(id: string): Promise<Message | null> {
      const result = await db.select().from(messages).where(eq(messages.id, id));
      return (result[0] as Message) || null;
    },

    /** Fetch messages oldest-first with pagination. */
    async findByRoomId(roomId: string, limit = 50, offset = 0): Promise<Message[]> {
      return (await db.select()
        .from(messages)
        .where(eq(messages.roomId, roomId))
        .orderBy(messages.createdAt)
        .limit(limit)
        .offset(offset)) as Message[];
    },

    /**
     * Create a message. If `data.id` is provided it's used (matching the optimistic ID
     * the client received from the socket broadcast). Otherwise the DB auto-generates one.
     */
    async create(data: { id?: string; roomId: string; senderId: string; content: string; status?: string }): Promise<Message> {
      const result = await db.insert(messages).values({
        ...(data.id ? { id: data.id } : {}),
        roomId: data.roomId,
        senderId: data.senderId,
        content: data.content,
        status: (data.status || 'sent') as any,
      }).returning();
      return result[0] as Message;
    },

    async updateStatus(id: string, status: string): Promise<void> {
      await db.update(messages).set({ status }).where(eq(messages.id, id));
    },
  };
}
