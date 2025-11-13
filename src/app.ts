// import express from "express";
import express, { Request, Response } from 'express';
import { registerRoutes } from "./routes/index.js";
import { connectRedis } from "./db/redisClient.js";
import { pool } from "./db/db.js";

export const app = express();

app.use(express.json());
registerRoutes(app);

app.get("/health", (_, res) => res.json({ status: "ok" }));


app.get('/users', async (req: Request, res: Response) => {
  try {
    // const cached = await redisClient.get('users');
    // if (cached) {
    //   console.log('Serving from Redis cache');
    //   return res.json(JSON.parse(cached));
    // }

    const result = await pool.query('SELECT id, username, role FROM users');
    // await redisClient.set("users", JSON.stringify(result.rows), { EX: 60 });
    console.log('Serving from Postgres DB');
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching users:', err);
    res.status(500).json({ error: "Database query failed" });
  }
});

const initConnections = async () => {
  try {
    console.log("Initializing Redis & Postgres connections...");
    await connectRedis();

    const client = await pool.connect();
    console.log("🐘 Connected to PostgreSQL database");
    client.release();

    console.log("All connections initialized successfully");
  } catch (err) {
    console.error("Database connection error:", err);
    process.exit(1);
  }
};

await initConnections();
