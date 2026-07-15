export interface SendMessageDTO {
  roomId: string;
  senderId: string;
  content: string;
}

export interface MessageResponse {
  id: string;
  roomId: string;
  senderId: string;
  content: string;
  status: string;
  createdAt: Date;
}
