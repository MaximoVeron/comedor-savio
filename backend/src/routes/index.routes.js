import { Router } from 'express';
import { authRoutes } from './auth.routes.js';
import { categoryRoutes } from './category.routes.js';
import { productRoutes } from './products.routes.js';

export const routes = Router();
routes.use(authRoutes);
routes.use(categoryRoutes);
routes.use(productRoutes);
