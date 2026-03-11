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
    // Enviar token como cookie
    res.cookie('token', token, {
      httpOnly: true, // No accesible desde JavaScript
    });
    return res.status(200).json({ message: 'Login exitoso', ok: true });
  } catch (error) {
    console.error('Error logging in user:', error);
    res.status(500).json({ message: 'Error logging in user', ok: false });
  }
};

export const logoutUser = (req, res) => {
  res.clearCookie('token'); // Eliminar cookie del navegador
  return res.json({ message: 'Logout exitoso' });
};
