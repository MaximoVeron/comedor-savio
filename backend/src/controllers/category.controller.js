import { CategoryModel } from '../models/categories.model.js';
import { AuditModel } from '../models/audit.model.js';

const ensureDefaultCategory = async () => {
  let category = await CategoryModel.findOne({ name: 'Otros' });
  if (!category) {
    category = await CategoryModel.create({ name: 'Otros' });
  }
  return category;
};

export const getCategories = async (req, res) => {
  try {
    const categories = await CategoryModel.find();
    return res.status(200).json({ message: 'categorias obtenidas', categories, ok: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'error al obtener las categorias', ok: false });
  }
};

export const createCategory = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: 'Nombre de categoría requerido', ok: false });

    const existing = await CategoryModel.findOne({ name });
    if (existing) return res.status(409).json({ message: 'Categoría ya existe', ok: false });

    const normalizedName = name.trim().toLowerCase();
    const newCategory = await CategoryModel.create({
      name: normalizedName,
      category: normalizedName,
    });
    await AuditModel.create({
      user: req.user.id,
      action: 'create category',
      resourceType: 'Category',
      resourceId: newCategory._id,
      details: { name: normalizedName },
    });

    return res.status(201).json({ message: 'categoria creada', category: newCategory, ok: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'error al crear la categoria', ok: false });
  }
};

export const editCategory = async (req, res) => {
  try {
    const editedCategory = await CategoryModel.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!editedCategory)
      return res.status(404).json({ message: 'Categoría no encontrada', ok: false });

    await AuditModel.create({
      user: req.user.id,
      action: 'edit category',
      resourceType: 'Category',
      resourceId: editedCategory._id,
      details: req.body,
    });

    return res
      .status(200)
      .json({ message: 'categoria editada', category: editedCategory, ok: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'error al editar la categoria', ok: false });
  }
};

export const deleteCategory = async (req, res) => {
  try {
    const deletedCategory = await CategoryModel.findByIdAndDelete(req.params.id);
    if (!deletedCategory)
      return res.status(404).json({ message: 'Categoría no encontrada', ok: false });

    await AuditModel.create({
      user: req.user.id,
      action: 'delete category',
      resourceType: 'Category',
      resourceId: deletedCategory._id,
      details: { name: deletedCategory.name },
    });

    return res.status(200).json({ message: 'categoria eliminada', ok: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'error al eliminar la categoria', ok: false });
  }
};
