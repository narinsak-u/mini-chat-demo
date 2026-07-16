import type { EventPublisher } from '../../application/interfaces/event-publisher.js';
import { getRabbitChannel } from './connection.js';

/**
 * RabbitMQ implementation of EventPublisher.
 * Publishes JSON-serialized messages to `chat.exchange` with the given routing key.
 * Messages are marked persistent so they survive broker restarts.
 */
export class RabbitPublisher implements EventPublisher {
  async publish(routingKey: string, data: any): Promise<void> {
    const channel = await getRabbitChannel();
    channel.publish('chat.exchange', routingKey, Buffer.from(JSON.stringify(data)), {
      persistent: true,
    });
  }
}
