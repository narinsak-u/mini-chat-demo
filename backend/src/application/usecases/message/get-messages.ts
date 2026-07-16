import type { MessageRepository } from '../../../domain/repositories/message-repository.js';

/**
 * Retrieve paginated messages for a room, oldest-first.
 * Used by the REST API to load the initial message history.
 */
export class GetMessagesUseCase {
  constructor(private messageRepo: MessageRepository) {}

  async execute(roomId: string, limit = 50, offset = 0) {
    return this.messageRepo.findByRoomId(roomId, limit, offset);
  }
}
