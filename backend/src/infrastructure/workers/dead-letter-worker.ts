import { getRabbitChannel } from '../rabbitmq/connection.js';

/**
 * Dead-letter worker — consumes messages that failed processing in other workers.
 * Currently logs the failed messages for debugging.
 * Could be extended with retry logic or alerting.
 */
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
