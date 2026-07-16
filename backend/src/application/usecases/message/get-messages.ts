import type { MessageRepository } from '../../../domain/repositories/message-repository.js';

/**
 * Retrieve paginated messages for a room, oldest-first.
 * Used by the REST API to load the initial message history.
 */
export function getMessages(
  messageRepo: MessageRepository,
  roomId: string,
  limit = 50,
  offset = 0,
) {
  return messageRepo.findByRoomId(roomId, limit, offset);
}
