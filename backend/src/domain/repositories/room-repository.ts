import type { Room } from '../entities/room.js';

export interface RoomRepository {
  findById(id: string): Promise<Room | null>;
  findByUserId(userId: string): Promise<Room[]>;
  create(data: { name: string; type: string; createdBy: string }): Promise<Room>;
  addMember(roomId: string, userId: string): Promise<void>;
  removeMember(roomId: string, userId: string): Promise<void>;
  isMember(roomId: string, userId: string): Promise<boolean>;
}
