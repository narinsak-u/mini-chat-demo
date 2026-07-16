import type { MessageRepository } from '../../../domain/repositories/message-repository.js';
import type { SendMessageDTO, MessageResponse } from '../../dtos/message.js';

/**
 * Persist a message to the database.
 * This is called by the chat worker after receiving the message from RabbitMQ.
 */
export class SendMessageUseCase {
  constructor(private messageRepo: MessageRepository) {}

  async execute(dto: SendMessageDTO): Promise<MessageResponse> {
    return this.messageRepo.create({
      roomId: dto.roomId,
      senderId: dto.senderId,
      content: dto.content,
    });
  }
}
