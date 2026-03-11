import { Router } from 'express';
import {
  createProduct,
  deleteProduct,
  editProduct,
  getProducts,
} from '../controllers/product.controller.js';

export const productRoutes = Router();
productRoutes.get('/products', getProducts);
productRoutes.post('/products', createProduct);
productRoutes.put('/products/:id', editProduct);
productRoutes.delete('/products/:id', deleteProduct);
