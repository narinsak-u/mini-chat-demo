import amqp from 'amqplib';
import { env } from '../../config/env.js';

let connection: amqp.ChannelModel | null = null;
let channel: amqp.Channel | null = null;

export async function getRabbitChannel(): Promise<amqp.Channel> {
  if (channel) return channel;
  connection = await amqp.connect(env.RABBITMQ_URL);
  channel = await connection.createChannel();
  await channel.assertExchange('chat.exchange', 'direct', { durable: true });
  await channel.assertQueue('chat.message', { durable: true });
  await channel.assertQueue('notification.send', { durable: true });
  await channel.assertQueue('dead-letter', { durable: true });
  await channel.bindQueue('chat.message', 'chat.exchange', 'chat.send');
  await channel.bindQueue('notification.send', 'chat.exchange', 'notification');
  return channel;
}

export async function closeRabbit(): Promise<void> {
  await channel?.close();
  await connection?.close();
}
