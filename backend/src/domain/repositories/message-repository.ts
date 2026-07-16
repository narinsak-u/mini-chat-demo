import type { Message } from '../entities/message.js';

/** Repository interface for Message persistence. */
export interface MessageRepository {
  findById(id: string): Promise<Message | null>;
  /** Returns messages oldest-first, with pagination. */
  findByRoomId(roomId: string, limit?: number, offset?: number): Promise<Message[]>;
  /** If `id` is provided it will be used (matching optimistic client ID); otherwise the DB generates one. */
  create(data: { id?: string; roomId: string; senderId: string; content: string; status?: string }): Promise<Message>;
  updateStatus(id: string, status: string): Promise<void>;
}
