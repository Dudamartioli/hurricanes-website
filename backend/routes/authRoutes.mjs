import { checkSession, loginAdmin, logoutAdmin } from '../controllers/authController.mjs';

export const authRoutes = {
  'GET /api/session': checkSession,
  'POST /api/login': loginAdmin,
  'POST /api/admin/logout': logoutAdmin,
};
