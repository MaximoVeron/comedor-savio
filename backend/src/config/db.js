import mongoose from 'mongoose';
import { UserModel } from '../models/user.model.js';
import { CategoryModel } from '../models/categories.model.js';
import { hashedPassword } from '../helpers/bcrypt.js';

export const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Conectado a la base de datos');

    // Garantizar usuario admin por defecto
    const adminEmail = 'admin@admin';
    let admin = await UserModel.findOne({ email: adminEmail });
    if (!admin) {
      admin = await UserModel.create({
        fullName: 'Administrador',
        email: adminEmail,
        password: await hashedPassword('abc123'),
        role: 'admin',
        status: 'active',
      });
      console.log('Usuario administrador creado');
    }

    // Limpiar índice viejo y normalizar categoría
    try {
      await CategoryModel.collection.dropIndex('category_1');
    } catch (err) {
      // puede no existir, ignora
    }

    try {
      await CategoryModel.collection.createIndex({ name: 1 }, { unique: true });
      await CategoryModel.collection.createIndex({ category: 1 }, { unique: true });
    } catch (err) {
      // ignore if ya existe
    }

    const categoriesWithoutCategory = await CategoryModel.find({
      $or: [{ category: { $exists: false } }, { category: null }, { category: '' }],
    });

    for (const cat of categoriesWithoutCategory) {
      if (cat.name) {
        cat.category = cat.name;
        await cat.save();
      }
    }

    const otros = await CategoryModel.findOne({ name: 'otros' });
    if (!otros) {
      await CategoryModel.create({ name: 'otros', category: 'otros' });
      console.log('Categoría "Otros" creada');
    }
  } catch (error) {
    console.log('No se pudo conectar a la base de datos', error);
    throw error;
  }
};
