import dotenv from 'dotenv';
dotenv.config();

/**
 * Centralized configuration loaded from environment variables (with sensible dev defaults).
 * In production, all values should be set via environment or a .env file.
 */
export const env = {
  PORT: parseInt(process.env.PORT || '3000', 10),
  /** Secret key for JWT signing — must be changed in production. */
  JWT_SECRET: process.env.JWT_SECRET || 'dev-secret-change-in-production',
  JWT_ACCESS_EXPIRES_IN: '15m',
  JWT_REFRESH_EXPIRES_IN: '7d',
  DATABASE_URL: process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/chatflow',
  REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',
  RABBITMQ_URL: process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672',
};
