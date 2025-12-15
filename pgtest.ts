import { Pool } from 'pg';
import 'dotenv/config';

const pool = new Pool({
  connectionString: process.env.POSTGRES_URL,
  ssl: { rejectUnauthorized: false },
});

pool
  .query('select 1')
  .then(() => {
    console.log('✅ Postgres connected');
    process.exit(0);
  })
  .catch((err) => {
    console.error('❌ Connection failed', err);
    process.exit(1);
  });
