import { getRabbitChannel } from '../rabbitmq/connection.js';

export async function startDeadLetterWorker() {
  const channel = await getRabbitChannel();
  await channel.consume('dead-letter', async (msg) => {
    if (!msg) return;
    try {
      const data = JSON.parse(msg.content.toString());
      console.warn('Dead-letter message:', data);
      channel.ack(msg);
    } catch (err) {
      console.error('Dead-letter worker error:', err);
      channel.ack(msg);
    }
  });
  console.log('Dead-letter worker started');
}
