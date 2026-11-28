import { Pool } from "pg";
import config from "./env";

export const pool = new Pool({
  connectionString: config.database_url_pooled,
});

export const initDb = async () => {
  try {
    await pool.query(`
        CREATE TABLE IF NOT EXISTS users(
          id SERIAL PRIMARY KEY,
          name VARCHAR(255),
          email VARCHAR(255) UNIQUE NOT NULL,
          password VARCHAR(255) NOT NULL,
          age INT,
          is_Active BOOLEAN DEFAULT true,
          role VARCHAR(20) DEFAULT 'user',

          created_at TIMESTAMP DEFAULT NOW(),
          updated_at TIMESTAMP DEFAULT NOW()
        )
      `);
  } catch (error) {}
};