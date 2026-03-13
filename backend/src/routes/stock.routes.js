import { Router } from 'express';
import { addStock, deleteStock, editStock, getStock } from '../controllers/stock.controller.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

export const stockRoutes = Router();
stockRoutes.get('/stock', authMiddleware, getStock);
stockRoutes.post('/stock/add', authMiddleware, addStock);
stockRoutes.put('/stock/:id', authMiddleware, editStock);
stockRoutes.delete('/stock/:id', authMiddleware, deleteStock);
