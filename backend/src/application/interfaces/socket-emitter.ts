/**
 * Socket.io emit interface — allows application use cases and workers
 * to send real-time events to connected clients without depending on Socket.io directly.
 */
export interface SocketEmitter {
  /** Emit an event to a specific user's private channel (user:{userId}). */
  emitToUser(userId: string, event: string, data: any): void;
  /** Emit an event to all users subscribed to a room (room:{roomId}). */
  emitToRoom(roomId: string, event: string, data: any): void;
}
