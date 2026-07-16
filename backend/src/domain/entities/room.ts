/** Chat room type: direct (1-to-1) or group (many members). */
export type RoomType = 'direct' | 'group';

/** A chat room that users can join and send messages to. */
export interface Room {
  id: string;
  name: string;
  type: RoomType;
  /** User ID of the room creator, or null for system-created rooms. */
  createdBy: string | null;
  createdAt: Date;
}
