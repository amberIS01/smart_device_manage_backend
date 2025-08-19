const authService = require('../services/auth.service');
const catchAsync = require('../utils/catchAsync');

class AuthController {
  signup = catchAsync(async (req, res) => {
    const { user, token } = await authService.signup(req.body);
    
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user
    });
  });

  login = catchAsync(async (req, res) => {
    const { email, password } = req.body;
    const { user, token } = await authService.login(email, password);
    
    res.json({
      success: true,
      token,
      user
    });
  });
}

module.exports = new AuthController();