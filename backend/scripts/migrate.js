import { readFile } from 'node:fs/promises';
import { createPool } from '../src/database.js';
const pool = createPool();
try {
  const sql = await readFile(new URL('../migrations/001_initial.sql', import.meta.url), 'utf8');
  await pool.query(sql);
  console.log('Database migration complete.');
} finally { await pool.end(); }
