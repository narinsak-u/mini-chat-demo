import type { Room } from '../entities/room.js';

/** Repository interface for Room persistence and membership management. */
export interface RoomRepository {
  findById(id: string): Promise<Room | null>;
  /** Returns all rooms a given user is a member of. */
  findByUserId(userId: string): Promise<Room[]>;
  create(data: { name: string; type: string; createdBy: string }): Promise<Room>;
  addMember(roomId: string, userId: string): Promise<void>;
  removeMember(roomId: string, userId: string): Promise<void>;
  isMember(roomId: string, userId: string): Promise<boolean>;
}
