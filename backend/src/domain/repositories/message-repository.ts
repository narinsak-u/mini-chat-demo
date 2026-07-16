import type { Message } from '../entities/message.js';

export interface MessageRepository {
  findById(id: string): Promise<Message | null>;
  findByRoomId(roomId: string, limit?: number, offset?: number): Promise<Message[]>;
  create(data: { id?: string; roomId: string; senderId: string; content: string; status?: string }): Promise<Message>;
  updateStatus(id: string, status: string): Promise<void>;
}
