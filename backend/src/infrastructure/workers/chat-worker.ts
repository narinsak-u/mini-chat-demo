import { getRabbitChannel } from '../rabbitmq/connection.js';
import type { MessageRepository } from '../../domain/repositories/message-repository.js';
import type { CacheService } from '../../application/interfaces/cache-service.js';
import type { EventPublisher } from '../../application/interfaces/event-publisher.js';

export async function startChatWorker(
  messageRepo: MessageRepository,
  cache: CacheService,
  publisher: EventPublisher,
) {
  const channel = await getRabbitChannel();
  await channel.consume('chat.message', async (msg) => {
    if (!msg) return;
    try {
      const data = JSON.parse(msg.content.toString());
      const saved = await messageRepo.create({
        id: data.id,
        roomId: data.roomId,
        senderId: data.senderId,
        content: data.content,
        status: 'sent',
      });
      await cache.del(`chat:recent:${data.roomId}`);
      channel.ack(msg);
    } catch (err) {
      console.error('Chat worker error:', err);
      channel.nack(msg, false, false);
    }
  });
  console.log('Chat worker started');
}
