export interface EventPublisher {
  publish(routingKey: string, data: any): Promise<void>;
}
