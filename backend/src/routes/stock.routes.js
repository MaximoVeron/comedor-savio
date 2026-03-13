import { Router } from 'express';
import { addStock, deleteStock, editStock, getStock } from '../controllers/stock.controller.js';

export const stockRoutes = Router();
stockRoutes.get('/stock', getStock);
stockRoutes.post('/stock/add', addStock);
stockRoutes.put('/stock/:id', editStock);
stockRoutes.delete('/stock/:id', deleteStock);
