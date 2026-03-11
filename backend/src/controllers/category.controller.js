import { CategoryModel } from '../models/categories.model.js';

export const getCategories = async (req, res) => {
  try {
    const categories = await CategoryModel.find();
    if (!categories) return res.status(404).json({ message: 'no hay categorias', ok: true });
    return res.status(200).json({ message: 'categorias obtenidas', categories, ok: true });
  } catch (error) {
    console.error(error);
    return res.status(400).json({ message: 'error al obtener las categorias', ok: true });
  }
};

export const createCategory = async (req, res) => {
  try {
    const newCategory = await CategoryModel.create(req.body);
    return res.status(201).json({ message: 'categoria creada', category: newCategory, ok: true });
  } catch (error) {
    console.error(error);
    return res.status(400).json({ message: 'error al crear la categoria', ok: true });
  }
};
export const editCategory = async (req, res) => {
  try {
    const editedCategory = await CategoryModel.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    return res
      .status(200)
      .json({ message: 'categoria editada', category: editedCategory, ok: true });
  } catch (error) {
    console.error(error);
    return res.status(400).json({ message: 'error al editar la categoria', ok: true });
  }
};
export const deleteCategory = async (req, res) => {
  try {
    await CategoryModel.findByIdAndDelete(req.params.id);
    return res.status(200).json({ message: 'categoria eliminada', ok: true });
  } catch (error) {
    console.error(error);
    return res.status(400).json({ message: 'error al eliminar la categoria', ok: true });
  }
};
