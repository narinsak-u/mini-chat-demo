import { Redis } from 'ioredis';
import { env } from '../../config/env.js';

/** Redis connection — created once at startup. Used for caching, presence, and rate limiting. */
export const redis = new Redis(env.REDIS_URL);
