import pg from 'pg';
const { Pool } = pg;

const pool = new Pool({
  database: 'kids_learn_play',
  host: 'localhost',
  port: 5432,
});

export default pool;
