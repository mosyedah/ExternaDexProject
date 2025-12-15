import { Pool } from 'pg';

export const pg = new Pool({
  connectionString: process.env.POSTGRES_URL,
  ssl: { rejectUnauthorized: false } //  Supabase said
});
