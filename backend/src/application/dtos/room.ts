/** Request body for POST /rooms. */
export interface CreateRoomDTO {
  name: string;
  /** Room type — defaults to 'group'. */
  type?: string;
}

/** Room object returned by the API. */
export interface RoomResponse {
  id: string;
  name: string;
  type: string;
  createdBy: string | null;
  createdAt: Date;
}
