/**
 * Generic key-value cache interface — backed by Redis in production.
 * Supports string values, expiry TTL, and Redis set operations (for online presence).
 */
export interface CacheService {
  /** Set a key with optional TTL (seconds). */
  set(key: string, value: string, ttlSeconds?: number): Promise<void>;
  /** Get a key's value, or null if missing/expired. */
  get(key: string): Promise<string | null>;
  /** Delete a key. */
  del(key: string): Promise<void>;
  /** Add a member to a set. */
  sadd(key: string, member: string): Promise<void>;
  /** Remove a member from a set. */
  srem(key: string, member: string): Promise<void>;
  /** Get all members of a set. */
  smembers(key: string): Promise<string[]>;
  /** Set TTL on an existing key. */
  expire(key: string, ttlSeconds: number): Promise<void>;
}
