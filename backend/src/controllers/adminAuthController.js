import { Admin } from '../models/Admin.js';
import { generateToken, setAuthCookie, clearAuthCookie } from '../middleware/auth.js';
import { sendSuccess } from '../utils/response.js';
import { unauthorized, badRequest } from '../utils/errors.js';

// POST /api/v1/admin/auth/login
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const admin = await Admin.findOne({ email: email.toLowerCase() }).select('+passwordHash');

    // Generic error message - don't reveal if email exists
    if (!admin) {
      throw unauthorized('Invalid email or password');
    }

    if (admin.status !== 'active') {
      throw unauthorized('Invalid email or password');
    }

    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      throw unauthorized('Invalid email or password');
    }

    // Update last login
    admin.lastLoginAt = new Date();
    await admin.save();

    const token = generateToken(admin._id);
    setAuthCookie(res, token);

    sendSuccess(res, {
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    }, 'Login successful');
  } catch (error) {
    next(error);
  }
};

// GET /api/v1/admin/auth/me
export const getMe = async (req, res, next) => {
  try {
    sendSuccess(res, {
      admin: {
        id: req.admin._id,
        name: req.admin.name,
        email: req.admin.email,
        role: req.admin.role,
        lastLoginAt: req.admin.lastLoginAt,
      },
    }, 'Profile retrieved');
  } catch (error) {
    next(error);
  }
};

// POST /api/v1/admin/auth/logout
export const logout = async (req, res, next) => {
  try {
    clearAuthCookie(res);
    sendSuccess(res, null, 'Logged out successfully');
  } catch (error) {
    next(error);
  }
};

// POST /api/v1/admin/auth/change-password
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    // Get admin with password hash
    const admin = await Admin.findById(req.admin._id).select('+passwordHash');
    if (!admin) {
      throw unauthorized('Admin not found');
    }

    // Verify current password
    const isMatch = await admin.comparePassword(currentPassword);
    if (!isMatch) {
      throw unauthorized('Current password is incorrect');
    }

    // Validate new password
    if (newPassword.length < 8) {
      throw badRequest('New password must be at least 8 characters');
    }

    // Update password (will be hashed by pre-save hook)
    admin.passwordHash = newPassword;
    await admin.save();

    sendSuccess(res, null, 'Password changed successfully');
  } catch (error) {
    next(error);
  }
};
