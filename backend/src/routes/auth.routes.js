import { Router } from 'express';
import {
  registerUser,
  loginUser,
  logoutUser,
  profileUser,
} from '../controllers/auth.controller.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

export const authRoutes = Router();
authRoutes.post('/auth/register', registerUser);
authRoutes.post('/auth/login', loginUser);
authRoutes.post('/auth/logout', authMiddleware, logoutUser);
authRoutes.get('/auth/profile', authMiddleware, profileUser); // Nueva ruta para obtener el perfil del usuario
