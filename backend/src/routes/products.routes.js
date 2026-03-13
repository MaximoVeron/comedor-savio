import { Router } from 'express';
import {
  createProduct,
  deleteProduct,
  editProduct,
  getProducts,
} from '../controllers/product.controller.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

export const productRoutes = Router();
productRoutes.get('/products', authMiddleware, getProducts);
productRoutes.post('/products', authMiddleware, createProduct);
productRoutes.put('/products/:id', authMiddleware, editProduct);
productRoutes.delete('/products/:id', authMiddleware, deleteProduct);
