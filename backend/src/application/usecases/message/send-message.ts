import type { MessageRepository } from '../../../domain/repositories/message-repository.js';
import type { SendMessageDTO, MessageResponse } from '../../dtos/message.js';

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
