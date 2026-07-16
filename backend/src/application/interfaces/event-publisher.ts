/**
 * Async event publisher — backed by RabbitMQ in production.
 * Publishes messages to an exchange with a routing key for worker consumption.
 */
export interface EventPublisher {
  publish(routingKey: string, data: any): Promise<void>;
}
