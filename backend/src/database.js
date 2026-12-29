import pg from 'pg';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const envFile = fileURLToPath(new URL('../../.env',import.meta.url));
if (existsSync(envFile)) process.loadEnvFile(envFile);

export function createPool() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required for PostgreSQL.');
  return new pg.Pool({ connectionString: process.env.DATABASE_URL });
}
