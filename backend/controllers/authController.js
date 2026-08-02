const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const UserModel = require('../models/userModel');
const ResponseHandler = require('../utils/responseHandler');

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_jwt_key_smart_mall_parking_2026';

class AuthController {
  // POST /api/auth/register or /api/register
  static async register(req, res) {
    try {
      const { name, email, password, role = 'CUSTOMER' } = req.body;

      if (!name || !email || !password) {
        return ResponseHandler.error(res, 'Name, email, and password are required fields.', 400);
      }

      const existingUser = await UserModel.findByEmail(email);
      if (existingUser) {
        return ResponseHandler.error(res, 'An account with this email already exists.', 400);
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const newUser = await UserModel.createUser({
        name,
        email,
        password: hashedPassword,
        role: role.toUpperCase()
      });

      const token = jwt.sign(
        { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      return ResponseHandler.success(
        res,
        'User registered successfully.',
        {
          token,
          user: {
            id: newUser.id,
            name: newUser.name,
            email: newUser.email,
            role: newUser.role
          }
        },
        201
      );
    } catch (error) {
      console.error('Registration Error:', error);
      return ResponseHandler.error(res, 'Internal server error during registration.', 500);
    }
  }

  // POST /api/auth/login or /api/login
  static async login(req, res) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return ResponseHandler.error(res, 'Email and password are required.', 400);
      }

      const user = await UserModel.findByEmail(email);
      if (!user) {
        return ResponseHandler.error(res, 'Invalid email or password credentials.', 401);
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return ResponseHandler.error(res, 'Invalid email or password credentials.', 401);
      }

      const token = jwt.sign(
        { id: user.id, name: user.name, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      return ResponseHandler.success(res, 'Login successful.', {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
    } catch (error) {
      console.error('Login Error:', error);
      return ResponseHandler.error(res, 'Internal server error during login.', 500);
    }
  }

  // POST /api/auth/logout or /api/logout
  static async logout(req, res) {
    return ResponseHandler.success(res, 'Logged out successfully.');
  }

  // GET /api/auth/profile or /api/profile
  static async getProfile(req, res) {
    try {
      const user = await UserModel.findById(req.user.id);
      if (!user) {
        return ResponseHandler.error(res, 'User profile not found.', 404);
      }
      return ResponseHandler.success(res, 'Profile retrieved.', { user });
    } catch (error) {
      return ResponseHandler.error(res, 'Failed to fetch user profile.', 500);
    }
  }
}

module.exports = AuthController;
