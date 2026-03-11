import { Router } from 'express';
import {
  createCategory,
  deleteCategory,
  editCategory,
} from '../controllers/category.controller.js';

export const categoryRoutes = Router();
categoryRoutes.post('/categories', createCategory);
categoryRoutes.put('/categories/:id', editCategory);
categoryRoutes.delete('/categories/:id', deleteCategory);
