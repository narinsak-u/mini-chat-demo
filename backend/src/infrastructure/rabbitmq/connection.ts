import amqp from 'amqplib';
import { env } from '../../config/env.js';

let connection: amqp.ChannelModel | null = null;
let channel: amqp.Channel | null = null;

/**
 * Get or create a RabbitMQ channel with declared exchange and queues.
 * - Exchange: `chat.exchange` (direct, durable)
 * - Queues: `chat.message` (bound with routing key 'chat.send')
 *          `notification.send` (bound with routing key 'notification')
 *          `dead-letter` (unbound — receives rejected messages)
 *
 * Queues are declared idempotently — calling this multiple times is safe.
 */
export async function getRabbitChannel(): Promise<amqp.Channel> {
  if (channel) return channel;
  connection = await amqp.connect(env.RABBITMQ_URL);
  channel = await connection.createChannel();
  await channel.assertExchange('chat.exchange', 'direct', { durable: true });
  // Main queues — each with a matching consumer
  await channel.assertQueue('chat.message', { durable: true });
  await channel.assertQueue('notification.send', { durable: true });
  // Dead-letter queue for messages that failed processing
  await channel.assertQueue('dead-letter', { durable: true });
  // Bind queues to the exchange with routing keys
  await channel.bindQueue('chat.message', 'chat.exchange', 'chat.send');
  await channel.bindQueue('notification.send', 'chat.exchange', 'notification');
  return channel;
}

export async function closeRabbit(): Promise<void> {
  await channel?.close();
  await connection?.close();
}
