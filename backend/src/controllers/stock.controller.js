import path from 'path';
import { StockModel } from '../models/stock.model.js';

export const addStock = async (req, res) => {
  try {
    const newStock = await StockModel.create(req.body);
    return res.status(201).json({ message: 'stock agregado', stock: newStock, ok: true });
  } catch (error) {
    console.error(error);
    return res.status(400).json({ message: 'error al agregar stock', ok: false });
  }
};

export const getStock = async (req, res) => {
  try {
    const stock = await StockModel.find().populate({
      path: 'product',
      select: '-_id',
      populate: {
        path: 'category',
        select: '-_id name',          
      },
    });
    if (!stock) return res.status(404).json({ message: 'no hay stock', ok: false });
    return res.status(200).json({ message: 'stock obtenido', stock, ok: true });
  } catch (error) {
    console.error(error);
    return res.status(400).json({ message: 'error al obtener stock', ok: false });
  }
};

export const editStock = async (req, res) => {
  try {
    const editedStock = await StockModel.findByIdAndUpdate(req.params.id, req.body, { new: true });
    return res.status(200).json({ message: 'stock editado', stock: editedStock, ok: true });
  } catch (error) {
    console.error(error);
    return res.status(400).json({ message: 'error al editar stock', ok: false });
  }
};

export const deleteStock = async (req, res) => {
  try {
    await StockModel.findByIdAndDelete(req.params.id);
    return res.status(200).json({ message: 'stock eliminado', ok: true });
  } catch (error) {
    console.error(error);
    return res.status(400).json({ message: 'error al eliminar stock', ok: false });
  }
};
