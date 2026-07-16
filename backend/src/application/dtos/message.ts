/** Data needed to send a message via the Socket.io gateway or use case. */
export interface SendMessageDTO {
  roomId: string;
  senderId: string;
  content: string;
}

/** Message object returned by the API and socket events. */
export interface MessageResponse {
  id: string;
  roomId: string;
  senderId: string;
  content: string;
  /** Delivery status: sending → sent → delivered → read. */
  status: string;
  createdAt: Date;
}
