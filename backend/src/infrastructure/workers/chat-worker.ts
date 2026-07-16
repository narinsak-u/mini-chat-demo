import { getRabbitChannel } from '../rabbitmq/connection.js';
import type { MessageRepository } from '../../domain/repositories/message-repository.js';
import type { CacheService } from '../../application/interfaces/cache-service.js';

/**
 * Chat worker — consumes messages from the `chat.message` queue.
 *
 * For each incoming message:
 * 1. Persists it to PostgreSQL (using the same ID the gateway generated for optimistic broadcast)
 * 2. Invalidates the Redis recent-messages cache for the room
 * 3. Acknowledges the message (or nacks it to the dead-letter queue on failure)
 */
export async function startChatWorker(
  messageRepo: MessageRepository,
  cache: CacheService,
) {
  const channel = await getRabbitChannel();
  await channel.consume('chat.message', async (msg) => {
    if (!msg) return;
    try {
      const data = JSON.parse(msg.content.toString());
      await messageRepo.create({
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
