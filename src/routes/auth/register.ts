import bcrypt from "bcryptjs";
import jwt from 'jsonwebtoken';
import { Request, Response } from 'express';
import { pool } from '../../db/db.js';
import { redisClient } from '../../db/redisClient.js';


const JWT_SECRET = process.env.JWT_SECRET as string;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';


export const register = async (req: Request, res: Response) => {

  const { username, password, role } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  try {

    const exsitingUser = await pool.query(
      'SELECT username FROM users WHERE username = $1',
      [username]
    );

    if (exsitingUser.rowCount) {
      return res.status(400).json({ error: 'Username already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const userRole = role ? role : 'user';
    const result = await pool.query(
      `INSERT INTO users(username, password_hash, role) 
       VALUES($1, $2, $3)
       RETURNING id, username, role`,
      [username, hashedPassword, userRole]
    );

    const newUser = result.rows[0];

    const token = jwt.sign(
      { id: newUser.id, username: newUser.username, role: newUser.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN } as jwt.SignOptions
    );

    await redisClient.set(`session:${newUser.id}`, token, { EX: 3600 });

    res.status(201).json({
      message: 'Registered user successfully',
      user: { id: newUser.id, user: newUser.username, role: newUser.role },
      token
    })

  } catch (error) {
    console.error('Registration error', error);
    res.status(500).json({ error: 'Internal server error' });
  }

}
