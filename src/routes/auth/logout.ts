import { Request, Response } from 'express';
import { redisClient } from '../../db/redisClient.js';
import { AuthenticatedRequest } from "../../middleware/authMiddleware.js";


export const logout = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user as { id: number };
    if (!user || !user.id) {
      return res.status(400).json({ error: 'Invalid user session' });
    }

    await redisClient.del(`session:${user.id}`);
    return res.json({ message: 'Successfully logged out' });
  } catch (error) {
    console.error('Logout error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }

};
