import type { CacheService } from '../../application/interfaces/cache-service.js';
import { redis } from './connection.js';

/**
 * Create a Redis-backed CacheService.
 * Used for:
 * - Online presence tracking (Redis sets with TTL)
 * - Typing indicators (per-room, per-user, 5s TTL)
 * - Rate limiting (sliding window counters)
 * - Message cache invalidation
 */
export function createRedisCacheService(): CacheService {
  return {
    async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
      if (ttlSeconds) {
        await redis.setex(key, ttlSeconds, value);
      } else {
        await redis.set(key, value);
      }
    },

    async get(key: string): Promise<string | null> {
      return redis.get(key);
    },

    async del(key: string): Promise<void> {
      await redis.del(key);
    },

    async sadd(key: string, member: string): Promise<void> {
      await redis.sadd(key, member);
    },

    async srem(key: string, member: string): Promise<void> {
      await redis.srem(key, member);
    },

    async smembers(key: string): Promise<string[]> {
      return redis.smembers(key);
    },

    async expire(key: string, ttlSeconds: number): Promise<void> {
      await redis.expire(key, ttlSeconds);
    },
  };
}
