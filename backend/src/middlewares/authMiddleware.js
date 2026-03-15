import { verifyToken } from '../helpers/jwt.js';

export const authMiddleware = (req, res, next) => {
  try {
    const token = req.cookies['token'];
    if (!token) {
      return res.status(401).json({ message: 'No autenticado' });
    }
    const decoded = verifyToken(token);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Token inválido o expirado' });
  }
};

export const adminMiddleware = (req, res, next) => {
  if (!req.user) return res.status(401).json({ message: 'No autenticado' });
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Acceso denegado, solo administradores' });
  }
  next();
};
