import type { MessageRepository } from '../../../domain/repositories/message-repository.js';

export class GetMessagesUseCase {
  constructor(private messageRepo: MessageRepository) {}

  async execute(roomId: string, limit = 50, offset = 0) {
    return this.messageRepo.findByRoomId(roomId, limit, offset);
  }
}
