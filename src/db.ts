import dotenv from 'dotenv';
import pkg from 'pg';


dotenv.config();
const { Pool } = pkg;


export const pool = new Pool({
  host: process.env.PGHOST,
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  database: process.env.PGDATABASE,
  port: Number(process.env.PGPORT) || 5432,
  max: 10,
  idleTimeoutMillis: 30000
});


pool.on('connect', () => {
  console.log('Connected to Postgress DB')
});

pool.on('error', (err) => {
  console.error('Postgress error:', err.message)
});
