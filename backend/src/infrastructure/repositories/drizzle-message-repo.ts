import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import type { MessageRepository } from '../../domain/repositories/message-repository.js';
import type { Message } from '../../domain/entities/message.js';
import { messages } from '../database/schema.js';
import { eq, desc } from 'drizzle-orm';

export class DrizzleMessageRepository implements MessageRepository {
  constructor(private db: PostgresJsDatabase<any>) {}

  async findById(id: string): Promise<Message | null> {
    const result = await this.db.select().from(messages).where(eq(messages.id, id));
    return (result[0] as Message) || null;
  }

  async findByRoomId(roomId: string, limit = 50, offset = 0): Promise<Message[]> {
    return (await this.db.select()
      .from(messages)
      .where(eq(messages.roomId, roomId))
      .orderBy(messages.createdAt)
      .limit(limit)
      .offset(offset)) as Message[];
  }

  async create(data: { id?: string; roomId: string; senderId: string; content: string; status?: string }): Promise<Message> {
    const result = await this.db.insert(messages).values({
      ...(data.id ? { id: data.id } : {}),
      roomId: data.roomId,
      senderId: data.senderId,
      content: data.content,
      status: (data.status || 'sent') as any,
    }).returning();
    return result[0] as Message;
  }

  async updateStatus(id: string, status: string): Promise<void> {
    await this.db.update(messages).set({ status }).where(eq(messages.id, id));
  }
}
