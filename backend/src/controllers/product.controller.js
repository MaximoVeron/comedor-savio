import { ProductModel } from '../models/products.model.js';

export const getProducts = async (req, res) => {
  try {
    const products = await ProductModel.find().populate('category', '-_id');
    return res.status(200).json({ message: 'productos obtenidos', products, ok: true });
  } catch (error) {
    console.error(error);
    return res.status(400).json({ message: 'error al obtener los productos', ok: true });
  }
};
export const createProduct = async (req, res) => {
  try {
    const newProduct = await ProductModel.create(req.body);
    return res.status(201).json({ message: 'producto creado', product: newProduct, ok: true });
  } catch (error) {
    console.error(error);
    return res.status(400).json({ message: 'error al crear el producto', ok: true });
  }
};
export const editProduct = async (req, res) => {
  try {
    const editedProduct = await ProductModel.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    return res.status(200).json({ message: 'producto editado', product: editedProduct, ok: true });
  } catch (error) {
    console.error(error);
    return res.status(400).json({ message: 'error al editar el producto', ok: true });
  }
};
export const deleteProduct = async (req, res) => {
  try {
    const deletedProduct = await ProductModel.findByIdAndDelete(req.params.id);
    return res
      .status(200)
      .json({ message: 'producto eliminado', product: deletedProduct, ok: true });
  } catch (error) {
    console.error(error);
    return res.status(400).json({ message: 'error al eliminar el producto', ok: true });
  }
};
