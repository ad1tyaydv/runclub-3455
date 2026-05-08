import { neon } from '@neondatabase/serverless';
const sql = neon('postgresql://neondb_owner:npg_Ei9by6roNjPl@ep-silent-waterfall-apo1jq16-pooler.c-7.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require');
await sql`ALTER TABLE projects ADD COLUMN IF NOT EXISTS upvotes integer NOT NULL DEFAULT 0`;
console.log('upvotes column ready');
