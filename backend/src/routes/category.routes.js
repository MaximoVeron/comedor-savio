import { Router } from 'express';
import {
  createCategory,
  deleteCategory,
  editCategory,
} from '../controllers/category.controller.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

export const categoryRoutes = Router();
categoryRoutes.post('/categories', authMiddleware, createCategory);
categoryRoutes.put('/categories/:id', authMiddleware, editCategory);
categoryRoutes.delete('/categories/:id', authMiddleware, deleteCategory);
