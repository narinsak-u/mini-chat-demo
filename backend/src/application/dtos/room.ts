export interface CreateRoomDTO {
  name: string;
  type?: string;
}

export interface RoomResponse {
  id: string;
  name: string;
  type: string;
  createdBy: string | null;
  createdAt: Date;
}
