import { ProductModel } from '../models/products.model.js';
import { CategoryModel } from '../models/categories.model.js';
import { AuditModel } from '../models/audit.model.js';

export const getProducts = async (req, res) => {
  try {
    const products = await ProductModel.find().populate('category', 'name');
    return res.status(200).json({ message: 'productos obtenidos', products, ok: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'error al obtener los productos', ok: false });
  }
};

export const createProduct = async (req, res) => {
  try {
    const { name, category, unit, price, stock } = req.body;

    if (!name || !category || !unit || price == null || stock == null) {
      return res.status(400).json({ message: 'Datos de producto incompletos', ok: false });
    }

    const existing = await ProductModel.findOne({ name });
    if (existing) return res.status(409).json({ message: 'Producto ya existe', ok: false });

    let categoryId = category;
    if (!categoryId) {
      const othersCat = await CategoryModel.findOne({ name: 'Otros' });
      if (!othersCat) {
        const newOther = await CategoryModel.create({ name: 'Otros' });
        categoryId = newOther._id;
      } else {
        categoryId = othersCat._id;
      }
    }

    const newProduct = await ProductModel.create({
      name,
      category: categoryId,
      unit,
      price,
      stock,
    });

    await AuditModel.create({
      user: req.user.id,
      action: 'create product',
      resourceType: 'Product',
      resourceId: newProduct._id,
      details: { name, category: newProduct.category, unit, price, stock },
    });

    return res.status(201).json({ message: 'producto creado', product: newProduct, ok: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'error al crear el producto', ok: false });
  }
};
export const editProduct = async (req, res) => {
  try {
    const updates = { ...req.body };

    // no permitir cambiar unidad para evitar inconsistencia histórica
    if (updates.unit) {
      delete updates.unit;
    }

    const editedProduct = await ProductModel.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).populate('category', 'name');

    if (!editedProduct)
      return res.status(404).json({ message: 'Producto no encontrado', ok: false });

    await AuditModel.create({
      user: req.user.id,
      action: 'edit product',
      resourceType: 'Product',
      resourceId: editedProduct._id,
      details: updates,
    });

    return res.status(200).json({ message: 'producto editado', product: editedProduct, ok: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'error al editar el producto', ok: false });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const deletedProduct = await ProductModel.findByIdAndDelete(req.params.id);
    if (!deletedProduct)
      return res.status(404).json({ message: 'Producto no encontrado', ok: false });

    await AuditModel.create({
      user: req.user.id,
      action: 'delete product',
      resourceType: 'Product',
      resourceId: deletedProduct._id,
      details: { name: deletedProduct.name },
    });

    return res
      .status(200)
      .json({ message: 'producto eliminado', product: deletedProduct, ok: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'error al eliminar el producto', ok: false });
  }
};
