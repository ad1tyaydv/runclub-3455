import { neon } from '@neondatabase/serverless';
const sql = neon('postgresql://neondb_owner:npg_Ei9by6roNjPl@ep-silent-waterfall-apo1jq16-pooler.c-7.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require');
await sql`CREATE TABLE IF NOT EXISTS images (
  id text PRIMARY KEY,
  data text NOT NULL,
  content_type text NOT NULL,
  created_at timestamp DEFAULT now() NOT NULL
)`;
console.log('Table created');
