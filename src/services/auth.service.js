const User = require('../models/User.model');
const AppError = require('../utils/AppError');
const { generateToken } = require('../utils/jwt');

class AuthService {
  async signup(userData) {
    // Check if user already exists
    const existingUser = await User.findOne({ email: userData.email });
    if (existingUser) {
      throw new AppError('Email already registered', 400);
    }

    // Create new user
    const user = await User.create(userData);
    
    return {
      user: user.toJSON(),
      token: generateToken(user._id)
    };
  }

  async login(email, password) {
    // Find user with password field
    const user = await User.findOne({ email }).select('+password');
    
    if (!user) {
      throw new AppError('Invalid credentials', 401);
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      throw new AppError('Invalid credentials', 401);
    }

    return {
      user: user.toJSON(),
      token: generateToken(user._id)
    };
  }
}

module.exports = new AuthService();