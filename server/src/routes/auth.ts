import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma.js';
import { authMiddleware } from '../middleware/auth.js';
import { Errors } from '../middleware/error.js';
import { registerSchema, loginSchema } from '../types/index.js';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'default-secret';
const JWT_EXPIRES_IN = '7d';

/**
 * 用户注册
 * @route POST /api/auth/register
 */
router.post('/register', async (req, res) => {
  const params = registerSchema.parse(req.body);

  // 检查邮箱是否已存在
  const existingEmail = await prisma.user.findUnique({
    where: { email: params.email },
  });

  if (existingEmail) {
    throw Errors.CONFLICT('该邮箱已被注册');
  }

  // 检查用户名是否已存在
  const existingUsername = await prisma.user.findUnique({
    where: { username: params.username },
  });

  if (existingUsername) {
    throw Errors.CONFLICT('该用户名已被使用');
  }

  // 创建用户
  const passwordHash = await bcrypt.hash(params.password, 10);
  const user = await prisma.user.create({
    data: {
      email: params.email,
      username: params.username,
      passwordHash,
    },
    select: {
      id: true,
      email: true,
      username: true,
      role: true,
      createdAt: true,
    },
  });

  // 生成 Token
  const token = jwt.sign(
    { id: user.id, email: user.email, username: user.username, role: user.role },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );

  res.status(201).json({
    code: 201,
    message: '注册成功',
    data: { user, token },
    timestamp: Date.now(),
  });
});

/**
 * 用户登录
 * @route POST /api/auth/login
 */
router.post('/login', async (req, res) => {
  const params = loginSchema.parse(req.body);

  // 查找用户
  const user = await prisma.user.findUnique({
    where: { email: params.email },
  });

  if (!user || !user.isActive) {
    throw Errors.UNAUTHORIZED();
  }

  // 验证密码
  const isValidPassword = await bcrypt.compare(params.password, user.passwordHash);
  if (!isValidPassword) {
    throw Errors.UNAUTHORIZED();
  }

  // 生成 Token
  const token = jwt.sign(
    { id: user.id, email: user.email, username: user.username, role: user.role },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );

  res.json({
    code: 200,
    message: '登录成功',
    data: {
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
      },
      token,
    },
    timestamp: Date.now(),
  });
});

/**
 * 获取当前用户信息
 * @route GET /api/auth/me
 */
router.get('/me', authMiddleware, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.id },
    select: {
      id: true,
      email: true,
      username: true,
      role: true,
      createdAt: true,
      _count: {
        select: {
          topics: true,
          alerts: true,
        },
      },
    },
  });

  res.json({
    code: 200,
    message: 'success',
    data: user,
    timestamp: Date.now(),
  });
});

/**
 * 修改密码
 * @route PUT /api/auth/password
 */
router.put('/password', authMiddleware, async (req, res) => {
  const { oldPassword, newPassword } = req.body;

  if (!oldPassword || !newPassword || newPassword.length < 6) {
    throw Errors.INVALID_PARAMS('密码长度至少6个字符');
  }

  const user = await prisma.user.findUnique({
    where: { id: req.user!.id },
  });

  if (!user) {
    throw Errors.UNAUTHORIZED();
  }

  // 验证旧密码
  const isValidPassword = await bcrypt.compare(oldPassword, user.passwordHash);
  if (!isValidPassword) {
    throw Errors.INVALID_PARAMS('原密码错误');
  }

  // 更新密码
  const passwordHash = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({
    where: { id: req.user!.id },
    data: { passwordHash },
  });

  res.json({
    code: 200,
    message: '密码修改成功',
    data: null,
    timestamp: Date.now(),
  });
});

export default router;
