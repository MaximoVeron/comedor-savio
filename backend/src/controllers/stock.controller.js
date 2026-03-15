import { StockModel } from '../models/stock.model.js';
import { ProductModel } from '../models/products.model.js';
import { AuditModel } from '../models/audit.model.js';

export const addStock = async (req, res) => {
  try {
    const { product: productId, quantity, movementType, price, description } = req.body;
    if (!productId || !quantity || !movementType || price == null) {
      return res.status(400).json({ message: 'Datos de movimiento incompletos', ok: false });
    }

    const product = await ProductModel.findById(productId);
    if (!product) return res.status(404).json({ message: 'Producto no encontrado', ok: false });

    if (movementType === 'salida' && product.stock - quantity < 0) {
      return res.status(400).json({ message: 'Stock insuficiente', ok: false });
    }

    const unit = product.unit;

    const stockMovement = await StockModel.create({
      product: product._id,
      quantity,
      movementType,
      price,
      user: req.user.id,
      unit,
      description,
    });

    product.stock =
      movementType === 'entrada' ? product.stock + quantity : product.stock - quantity;
    await product.save();

    await AuditModel.create({
      user: req.user.id,
      action: `${movementType} stock`,
      resourceType: 'Stock',
      resourceId: stockMovement._id,
      details: { product: product.name, quantity, unit, price },
    });

    return res.status(201).json({ message: 'stock agregado', stock: stockMovement, ok: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'error al agregar stock', ok: false });
  }
};

export const getStock = async (req, res) => {
  try {
    const stock = await StockModel.find()
      .populate('product', 'name unit category')
      .populate('user', 'fullName email');

    return res.status(200).json({ message: 'stock obtenido', stock, ok: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'error al obtener stock', ok: false });
  }
};

export const editStock = async (req, res) => {
  try {
    const movement = await StockModel.findById(req.params.id);
    if (!movement) return res.status(404).json({ message: 'Movimiento no encontrado', ok: false });

    const product = await ProductModel.findById(movement.product);
    if (!product) return res.status(404).json({ message: 'Producto no encontrado', ok: false });

    const { quantity, movementType, price, description } = req.body;

    // revert old movement impact
    if (movement.movementType === 'entrada') product.stock -= movement.quantity;
    else product.stock += movement.quantity;

    // apply new movement
    const nextQuantity = quantity ?? movement.quantity;
    const nextType = movementType ?? movement.movementType;

    if (nextType === 'salida' && product.stock - nextQuantity < 0) {
      return res.status(400).json({ message: 'Stock insuficiente tras editar', ok: false });
    }

    if (nextType === 'entrada') product.stock += nextQuantity;
    else product.stock -= nextQuantity;

    movement.quantity = nextQuantity;
    movement.movementType = nextType;
    movement.price = price ?? movement.price;
    movement.description = description ?? movement.description;

    await product.save();
    await movement.save();

    await AuditModel.create({
      user: req.user.id,
      action: 'edit stock',
      resourceType: 'Stock',
      resourceId: movement._id,
      details: {
        quantity: movement.quantity,
        movementType: movement.movementType,
        price: movement.price,
      },
    });

    return res.status(200).json({ message: 'stock editado', stock: movement, ok: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'error al editar stock', ok: false });
  }
};

export const deleteStock = async (req, res) => {
  try {
    const movement = await StockModel.findById(req.params.id);
    if (!movement) return res.status(404).json({ message: 'Movimiento no encontrado', ok: false });

    const product = await ProductModel.findById(movement.product);
    if (product) {
      if (movement.movementType === 'entrada') product.stock -= movement.quantity;
      else product.stock += movement.quantity;
      if (product.stock < 0) product.stock = 0;
      await product.save();
    }

    await movement.remove();

    await AuditModel.create({
      user: req.user.id,
      action: 'delete stock',
      resourceType: 'Stock',
      resourceId: movement._id,
      details: { product: product?.name || null, quantity: movement.quantity },
    });

    return res.status(200).json({ message: 'stock eliminado', ok: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'error al eliminar stock', ok: false });
  }
};
