import { Router } from 'express';
import {
  listUsers,
  approveUser,
  rejectUser,
  blockUser,
  getAuditLogs,
} from '../controllers/user.controller.js';
import { authMiddleware, adminMiddleware } from '../middlewares/authMiddleware.js';

export const userRoutes = Router();

userRoutes.get('/users', authMiddleware, adminMiddleware, listUsers);
userRoutes.post('/users/:id/approve', authMiddleware, adminMiddleware, approveUser);
userRoutes.post('/users/:id/reject', authMiddleware, adminMiddleware, rejectUser);
userRoutes.post('/users/:id/block', authMiddleware, adminMiddleware, blockUser);
userRoutes.get('/audit', authMiddleware, adminMiddleware, getAuditLogs);
