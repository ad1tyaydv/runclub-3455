import { neon } from '@neondatabase/serverless';
import fs from 'fs';
const env = fs.readFileSync('/home/user/runclub/.env', 'utf8');
const m = env.match(/DATABASE_URL="([^"]+)"/);
if (!m) throw new Error('DATABASE_URL missing');
const sql = neon(m[1]);
await sql`CREATE TABLE IF NOT EXISTS "contestProjectVotes" (id text primary key, "contestId" text not null references contests(id) on delete cascade, "projectId" text not null references projects(id) on delete cascade, "userId" text not null references users(id) on delete cascade, created_at timestamp default now() not null)`;
await sql`CREATE UNIQUE INDEX IF NOT EXISTS contest_project_votes_user_contest_unique ON "contestProjectVotes" ("userId", "contestId")`;
console.log('contest votes ready');
