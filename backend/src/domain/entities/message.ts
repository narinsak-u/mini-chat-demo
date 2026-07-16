/** Delivery status of a message — progresses from sending → sent → delivered → read. */
export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read';

/** A single message in a chat room. */
export interface Message {
  id: string;
  roomId: string;
  senderId: string;
  content: string;
  /** Current delivery status. Updated as the message flows through the system. */
  status: MessageStatus;
  createdAt: Date;
}
