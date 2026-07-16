import { getRabbitChannel } from '../rabbitmq/connection.js';
import type { NotificationRepository } from '../../domain/repositories/notification-repository.js';
import type { SocketEmitter } from '../../application/interfaces/socket-emitter.js';

export async function startNotificationWorker(
  notificationRepo: NotificationRepository,
  socketEmitter: SocketEmitter,
) {
  const channel = await getRabbitChannel();
  await channel.consume('notification.send', async (msg) => {
    if (!msg) return;
    try {
      const data = JSON.parse(msg.content.toString());
      if (!data.userId) {
        channel.ack(msg);
        return;
      }
      const notification = await notificationRepo.create({
        userId: data.userId,
        type: data.type || 'info',
        message: data.message || '',
      });
      socketEmitter.emitToUser(data.userId, 'notification', notification);
      channel.ack(msg);
    } catch (err) {
      console.error('Notification worker error:', err);
      channel.nack(msg, false, false);
    }
  });
  console.log('Notification worker started');
}
