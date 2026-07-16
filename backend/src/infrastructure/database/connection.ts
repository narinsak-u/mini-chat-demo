import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import { env } from '../../config/env.js';
import * as schema from './schema.js';

/** PostgreSQL connection pool — created once at startup and reused across the app. */
const client = postgres(env.DATABASE_URL);
/** Drizzle ORM instance with typed schema. */
export const db = drizzle(client, { schema });
export { schema };
