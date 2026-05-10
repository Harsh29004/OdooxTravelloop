const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/db');
const { JWT_SECRET, JWT_EXPIRES_IN } = require('../config/env');

const SALT_ROUNDS = 12;

const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, name: user.name },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
};

const sanitizeUser = (user) => {
  const { passwordHash, ...safe } = user;
  return safe;
};

const signup = async ({ name, email, password }) => {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    const err = new Error('Email already registered');
    err.status = 409;
    err.field = 'email';
    throw err;
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await prisma.user.create({
    data: { name: name.trim(), email, passwordHash },
  });

  const token = generateToken(user);
  return { token, user: sanitizeUser(user) };
};

const login = async ({ email, password }) => {
  const cleanEmail = email.trim().toLowerCase();
  const user = await prisma.user.findUnique({ where: { email: cleanEmail } });
  if (!user) {
    const err = new Error('Invalid email or password');
    err.status = 401;
    throw err;
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    const err = new Error('Invalid email or password');
    err.status = 401;
    throw err;
  }

  const token = generateToken(user);
  return { token, user: sanitizeUser(user) };
};

const getMe = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true, name: true, email: true,
      profilePhoto: true, isAdmin: true,
      createdAt: true,
      _count: { select: { trips: true } },
    },
  });
  return user;
};

const updateProfile = async (userId, { name, email, currentPassword, newPassword, profilePhoto }) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw Object.assign(new Error('User not found'), { status: 404 });

  const updateData = {};

  if (name) updateData.name = name.trim();

  if (profilePhoto !== undefined) updateData.profilePhoto = profilePhoto;

  if (email && email !== user.email) {
    if (!currentPassword) throw Object.assign(new Error('Current password required to change email'), { status: 400 });
    const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isMatch) throw Object.assign(new Error('Current password is incorrect'), { status: 401 });
    const existingEmail = await prisma.user.findUnique({ where: { email } });
    if (existingEmail) throw Object.assign(new Error('Email already in use'), { status: 409 });
    updateData.email = email;
  }

  if (newPassword) {
    if (!currentPassword) throw Object.assign(new Error('Current password required to change password'), { status: 400 });
    const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isMatch) throw Object.assign(new Error('Current password is incorrect'), { status: 401 });
    updateData.passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
  }

  const updated = await prisma.user.update({ where: { id: userId }, data: updateData });
  return sanitizeUser(updated);
};

const deleteAccount = async (userId) => {
  await prisma.user.delete({ where: { id: userId } });
};

module.exports = { signup, login, getMe, updateProfile, deleteAccount };
