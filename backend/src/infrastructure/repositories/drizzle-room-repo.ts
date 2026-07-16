import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import type { RoomRepository } from '../../domain/repositories/room-repository.js';
import type { Room } from '../../domain/entities/room.js';
import { rooms, roomMembers } from '../database/schema.js';
import { eq, and } from 'drizzle-orm';
import { v4 as uuid } from 'uuid';

/** Create a Drizzle (PostgreSQL) RoomRepository with membership management. */
export function createDrizzleRoomRepository(db: PostgresJsDatabase<any>): RoomRepository {
  return {
    async findById(id: string): Promise<Room | null> {
      const result = await db.select().from(rooms).where(eq(rooms.id, id));
      return result[0] || null;
    },

    /** JOIN rooms with room_members to find rooms the user belongs to. */
    async findByUserId(userId: string): Promise<Room[]> {
      return db
        .select({
          id: rooms.id,
          name: rooms.name,
          type: rooms.type,
          createdBy: rooms.createdBy,
          createdAt: rooms.createdAt,
        })
        .from(rooms)
        .innerJoin(roomMembers, eq(rooms.id, roomMembers.roomId))
        .where(eq(roomMembers.userId, userId));
    },

    /** Create room with a manually generated UUID. */
    async create(data: { name: string; type: string; createdBy: string }): Promise<Room> {
      const result = await db.insert(rooms).values({
        id: uuid(),
        name: data.name,
        type: data.type as any,
        createdBy: data.createdBy,
      }).returning();
      return result[0];
    },

    async addMember(roomId: string, userId: string): Promise<void> {
      await db.insert(roomMembers).values({ roomId, userId });
    },

    async removeMember(roomId: string, userId: string): Promise<void> {
      await db.delete(roomMembers)
        .where(and(eq(roomMembers.roomId, roomId), eq(roomMembers.userId, userId)));
    },

    async isMember(roomId: string, userId: string): Promise<boolean> {
      const result = await db.select()
        .from(roomMembers)
        .where(and(eq(roomMembers.roomId, roomId), eq(roomMembers.userId, userId)));
      return result.length > 0;
    },
  };
}
