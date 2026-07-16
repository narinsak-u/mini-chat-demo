import type { Request, Response, NextFunction } from 'express';
import type { CacheService } from '../../application/interfaces/cache-service.js';

const RATE_LIMIT_WINDOW = 60; // seconds
const RATE_LIMIT_MAX = 30;    // max requests per window

/**
 * Redis-backed rate limiter middleware.
 * - Authenticated requests are keyed by userId
 * - Unauthenticated requests are keyed by IP address
 * - Returns 429 when the limit is exceeded
 */
export function createRateLimiter(cache: CacheService) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).userId || req.ip;
    const key = `rate-limit:user:${userId}`;
    const current = await cache.get(key);
    const count = current ? parseInt(current, 10) : 0;
    if (count >= RATE_LIMIT_MAX) {
      res.status(429).json({ error: 'Too many requests, try again later' });
      return;
    }
    await cache.set(key, String(count + 1), RATE_LIMIT_WINDOW);
    next();
  };
}
