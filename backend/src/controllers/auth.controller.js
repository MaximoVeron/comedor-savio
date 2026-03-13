import { comparePassword, hashedPassword } from '../helpers/bcrypt.js';
import { generateToken } from '../helpers/jwt.js';
import { UserModel } from '../models/user.model.js';

export const registerUser = async (req, res) => {
  const { fullName, email, password } = req.body;
  try {
    const hashPassword = await hashedPassword(password);
    const newUser = await UserModel.create({
      fullName,
      email,
      password: hashPassword,
    });
    res.status(201).json({ message: 'User registered successfully', user: newUser, ok: true });
  } catch (error) {
    console.error('Error registering user:', error);
    res.status(500).json({ message: 'Error registering user', ok: false });
  }
};

export const loginUser = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await UserModel.findOne({ email });
    if (!user) return res.status(401).json({ message: 'credenciales invalidas', ok: false });
    const checkPassword = await comparePassword(password, user.password);
    if (!checkPassword)
      return res.status(401).json({ message: 'credenciales invalidas', ok: false });
    // Generar JWT
    const token = generateToken({
      id: user._id,
      fullName: user.fullName,
      email: user.email,
    });
    // Enviar token como cookie (para CORS en desarrollo)
    res.cookie('token', token, {
      httpOnly: true, // No accesible desde JavaScript
      sameSite: 'none',
      secure: false, // Cambiar a true en producción con HTTPS
    });
    return res.status(200).json({ message: 'Login exitoso', ok: true });
  } catch (error) {
    console.error('Error logging in user:', error);
    res.status(500).json({ message: 'Error logging in user', ok: false });
  }
};

export const profileUser = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'No autenticado', ok: false });
    return res.status(200).json({ user: req.user, ok: true });
  } catch (error) {
    console.error('Error obteniendo perfil:', error);
    res.status(500).json({ message: 'Error obteniendo perfil', ok: false });
  }
};

export const logoutUser = async (req, res) => {
  try {
    res.clearCookie('token');
    return res.status(200).json({ message: 'Logout exitoso', ok: true });
  } catch (error) {
    console.error('Error en logout:', error);
    res.status(500).json({ message: 'Error en logout', ok: false });
  }
};
