const authService = require('../services/authService');

const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const signup = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const result = await authService.signup({ name, email, password });
  res.status(201).json(result);
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const result = await authService.login({ email, password });
  res.json(result);
});

const getMe = asyncHandler(async (req, res) => {
  const user = await authService.getMe(req.user.id);
  res.json({ user });
});

const updateProfile = asyncHandler(async (req, res) => {
  const profilePhoto = req.file ? `/uploads/${req.file.filename}` : undefined;
  const user = await authService.updateProfile(req.user.id, { ...req.body, profilePhoto });
  res.json({ user });
});

const deleteAccount = asyncHandler(async (req, res) => {
  await authService.deleteAccount(req.user.id);
  res.json({ message: 'Account deleted successfully' });
});

const forgotPassword = asyncHandler(async (req, res) => {
  // For hackathon: return a demo reset token
  res.json({ message: 'If this email exists, a reset link has been sent', token: 'demo-reset-token' });
});

module.exports = { signup, login, getMe, updateProfile, deleteAccount, forgotPassword };
