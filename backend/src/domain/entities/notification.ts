/** A notification for a specific user (e.g. new message, mention, system alert). */
export interface Notification {
  id: string;
  userId: string;
  /** Notification category — 'new-message', 'mention', 'system', etc. */
  type: string;
  /** Human-readable notification text. */
  message: string;
  /** Whether the user has dismissed/read this notification. */
  read: boolean;
  createdAt: Date;
}
