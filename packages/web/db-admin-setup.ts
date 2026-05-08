import { neon } from '@neondatabase/serverless';
import fs from 'fs';
const env = fs.readFileSync('/home/user/runclub/.env', 'utf8');
const m = env.match(/DATABASE_URL="([^"]+)"/);
if (!m) throw new Error('DATABASE_URL missing');
const sql = neon(m[1]);
await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS role text NOT NULL DEFAULT 'ADMIN'`;
await sql`CREATE TABLE IF NOT EXISTS contests (id text primary key, "userId" text not null references users(id) on delete cascade, description text not null, "imageUrl" text not null, "xUrl" text not null, created_at timestamp default now() not null, updated_at timestamp default now() not null)`;
console.log('db ok');
