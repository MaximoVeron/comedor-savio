import { comparePassword, hashedPassword } from '../helpers/bcrypt.js';
import { generateToken } from '../helpers/jwt.js';
import { UserModel } from '../models/user.model.js';

export const registerUser = async (req, res) => {
  const { fullName, email, password } = req.body;
  if (!fullName || !email || !password) {
    return res.status(400).json({ message: 'Datos incompletos', ok: false });
  }

  try {
    const existingUser = await UserModel.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(409).json({ message: 'Usuario ya existe', ok: false });
    }

    const hashPassword = await hashedPassword(password);

    const userData = {
      fullName,
      email: email.toLowerCase().trim(),
      password: hashPassword,
      status: 'pending',
      role: 'user',
    };

    const newUser = await UserModel.create(userData);
    return res
      .status(201)
      .json({ message: 'Registro creado exitosamente', user: newUser, ok: true });
  } catch (error) {
    console.error('Error registering user:', error);
    return res.status(500).json({ message: 'Error registrando usuario', ok: false });
  }
};

export const loginUser = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email y contraseña son requeridos', ok: false });
  }

  try {
    const user = await UserModel.findOne({ email: email.toLowerCase().trim() });
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado', ok: false });

    const checkPassword = await comparePassword(password, user.password);
    if (!checkPassword)
      return res.status(401).json({ message: 'Credenciales inválidas', ok: false });

    const payload = {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      status: user.status,
    };

    const token = generateToken(payload);

    res.cookie('token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      maxAge: 1000 * 60 * 60 * 24 * 7,
    });

    return res.status(200).json({ message: 'Login exitoso', user: payload, token, ok: true });
  } catch (error) {
    console.error('Error logging in user:', error);
    return res.status(500).json({ message: 'Error al iniciar sesión', ok: false });
  }
};

export const profileUser = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'No autenticado', ok: false });
    const user = await UserModel.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado', ok: false });
    return res.status(200).json({ user, ok: true });
  } catch (error) {
    console.error('Error obteniendo perfil:', error);
    return res.status(500).json({ message: 'Error obteniendo perfil', ok: false });
  }
};

export const logoutUser = async (req, res) => {
  try {
    res.clearCookie('token');
    return res.status(200).json({ message: 'Logout exitoso', ok: true });
  } catch (error) {
    console.error('Error en logout:', error);
    return res.status(500).json({ message: 'Error en logout', ok: false });
  }
};
