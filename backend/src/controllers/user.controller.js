import { UserModel } from '../models/user.model.js';
import { AuditModel } from '../models/audit.model.js';

export const listUsers = async (req, res) => {
  try {
    const users = await UserModel.find().select('-password');
    return res.status(200).json({ message: 'Usuarios listados', users, ok: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Error al listar usuarios', ok: false });
  }
};

const updateUserStatus = async (req, res, status) => {
  try {
    const user = await UserModel.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado', ok: false });

    user.status = status;
    await user.save();

    await AuditModel.create({
      user: req.user.id,
      action: `${status} usuario`,
      resourceType: 'User',
      resourceId: user._id,
      details: { email: user.email },
    });

    return res.status(200).json({ message: `Usuario ${status}`, user, ok: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Error al cambiar estado de usuario', ok: false });
  }
};

export const approveUser = async (req, res) => updateUserStatus(req, res, 'active');
export const rejectUser = async (req, res) => updateUserStatus(req, res, 'rejected');
export const blockUser = async (req, res) => updateUserStatus(req, res, 'blocked');

export const getAuditLogs = async (req, res) => {
  try {
    const logs = await AuditModel.find()
      .populate('user', 'fullName email role')
      .sort({ createdAt: -1 })
      .limit(200);
    return res.status(200).json({ message: 'Auditoria obtenida', logs, ok: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Error al obtener auditoria', ok: false });
  }
};
