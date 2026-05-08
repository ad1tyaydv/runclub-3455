import { neon } from '@neondatabase/serverless';
import fs from 'fs';
const env = fs.readFileSync('/home/user/runclub/.env', 'utf8');
const m = env.match(/DATABASE_URL="([^"]+)"/);
if (!m) throw new Error('DATABASE_URL missing');
const sql = neon(m[1]);
await sql`ALTER TABLE contests ADD COLUMN IF NOT EXISTS rules text NOT NULL DEFAULT ''`;
await sql`ALTER TABLE contests ADD COLUMN IF NOT EXISTS "maxProjectsPerUser" integer NOT NULL DEFAULT 1`;
console.log('contest rules ready');
