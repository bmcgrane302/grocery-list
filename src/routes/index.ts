import { Express } from "express";
import authRoutes from "./auth/index.js";

export const registerRoutes = (app: Express) => {
  app.use("/api/auth", authRoutes);
};
