import { neon } from '@neondatabase/serverless';
import fs from 'fs';
const env = fs.readFileSync('/home/user/runclub/.env', 'utf8');
const m = env.match(/DATABASE_URL="([^"]+)"/);
if (!m) throw new Error('DATABASE_URL missing');
const sql = neon(m[1]);
await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS "activeContestId" text`;
console.log('activeContestId ready');
