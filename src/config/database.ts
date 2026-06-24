import { Pool, PoolClient } from "pg";
import logger from "./logger";

const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

pool.on("connect", () => {
  logger.info("PostgreSQL client connected");
});

pool.on("error", (err: Error) => {
  logger.error("PostgreSQL pool error:", err);
  process.exit(1);
});

export const connectDB = async (): Promise<void> => {
  try {
    const client: PoolClient = await pool.connect();
    const result = await client.query("SELECT NOW()");
    logger.info(`PostgreSQL connected at: ${result.rows[0].now}`);
    client.release();
  } catch (error) {
    logger.error("PostgreSQL connection failed:", error);
    process.exit(1);
  }
};

export const query = (text: string, params?: unknown[]) =>
  pool.query(text, params);

export const getClient = () => pool.connect();

export default pool;
