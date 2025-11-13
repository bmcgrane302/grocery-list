import express from "express";
import { login } from "./login.js";
import { logout } from "./logout.js";
import { register } from './register.js';
import { authMiddleware } from "../../middleware/authMiddleware.js";

const router = express.Router();

router.post("/login", login);
router.post("/logout", authMiddleware, logout);
router.post('/register', register);

export default router;
