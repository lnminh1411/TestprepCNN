// Creates the tables in api/schema.sql. Safe to run again.
// node --env-file=.env.local Scripts/migrate_db.mjs
import { readFileSync } from 'node:fs';
import { neon } from '@neondatabase/serverless';

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is not set');
  process.exit(1);
}
const sql = neon(process.env.DATABASE_URL);
const statements = readFileSync(new URL('../api/schema.sql', import.meta.url), 'utf8').split(';').map((s) => s.trim()).filter(Boolean);
await sql.transaction(statements.map((s) => sql.query(s)));
console.log(`OK, ${statements.length} statements applied`);
