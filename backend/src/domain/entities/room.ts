export type RoomType = 'direct' | 'group';

export interface Room {
  id: string;
  name: string;
  type: RoomType;
  createdBy: string | null;
  createdAt: Date;
}
