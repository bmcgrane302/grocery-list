import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import { pool } from './db.js';
import { redisClient, connectRedis } from './redisClient.js';
import { login } from './auth.js';
import { logout } from './routes/logout.js'
import { authMiddleware } from "./middleware/authMiddleware.js";


dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;


app.use(express.json());


app.post('/login', login);

app.get('/health', (req: Request, res: Response) => {
  res.send({ status: 'ok' });
});

app.post('/logout', authMiddleware, logout);

app.get('/users', authMiddleware, async (req: Request, res: Response) => {
  try {
    const cached = await redisClient.get('users');
    if (cached) {
      console.log('Serving from Redis cache');
      return res.json(JSON.parse(cached));
    }

    const result = await pool.query('SELECT id, username, role FROM users');
    await redisClient.set("users", JSON.stringify(result.rows), { EX: 60 });
    console.log('Serving from Postgres DB');
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching users:', err);
    res.status(500).json({ error: "Database query failed" });
  }
});


(async () => {
  try {
    await connectRedis();
    console.log("Starting Grocery List API...");
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  } catch (err) {
    console.error("Failed to connect to Redis:", err);
    process.exit(1);
  }
})();
