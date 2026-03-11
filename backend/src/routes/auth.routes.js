import { Router } from 'express';
import { registerUser, loginUser, logoutUser } from '../controllers/auth.controller.js';

export const authRoutes = Router();
authRoutes.post('/auth/register', registerUser);
authRoutes.post('/auth/login', loginUser);
authRoutes.post('/auth/logout', logoutUser);
