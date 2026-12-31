import { Pool } from "pg";

// Uses DATABASE_URL, same PostgreSQL database as the Python backends
export const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL ||
    "postgresql://postgres:postgres@localhost:5432/tasktracker",
});

export async function initDb(db: { query: (sql: string) => Promise<unknown> } = pool) {
  await db.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      email VARCHAR(200) UNIQUE NOT NULL,
      password_hash VARCHAR(200) NOT NULL
    );
  `);
  await db.query(`
    CREATE TABLE IF NOT EXISTS node_tasks (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title VARCHAR(200) NOT NULL,
      done BOOLEAN NOT NULL DEFAULT FALSE
    );
  `);
}
