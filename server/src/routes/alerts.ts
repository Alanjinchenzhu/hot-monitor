import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { authMiddleware } from '../middleware/auth.js';
import { Errors } from '../middleware/error.js';
import { createAlertSchema, paginationSchema } from '../types/index.js';

const router = Router();

/**
 * 获取通知规则列表
 * @route GET /api/alerts
 */
router.get('/', authMiddleware, async (req, res) => {
  const { page, pageSize } = paginationSchema.parse(req.query);

  const [list, total] = await Promise.all([
    prisma.alert.findMany({
      where: { userId: req.user!.id },
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      include: {
        topic: {
          select: { id: true, name: true },
        },
        _count: {
          select: { notifications: true },
        },
      },
    }),
    prisma.alert.count({ where: { userId: req.user!.id } }),
  ]);

  res.json({
    code: 200,
    message: 'success',
    data: {
      list: list.map(alert => ({
        ...alert,
        condition: JSON.parse(alert.condition),
        channels: JSON.parse(alert.channels),
        schedule: alert.schedule ? JSON.parse(alert.schedule) : null,
        notificationCount: alert._count.notifications,
      })),
      total,
      page,
      pageSize,
    },
    timestamp: Date.now(),
  });
});

/**
 * 创建通知规则
 * @route POST /api/alerts
 */
router.post('/', authMiddleware, async (req, res) => {
  const params = createAlertSchema.parse(req.body);

  const alert = await prisma.alert.create({
    data: {
      name: params.name,
      description: params.description,
      topicId: params.topicId,
      condition: JSON.stringify(params.condition),
      channels: JSON.stringify(params.channels),
      schedule: params.schedule ? JSON.stringify(params.schedule) : null,
      userId: req.user!.id,
    },
    include: {
      topic: {
        select: { id: true, name: true },
      },
    },
  });

  res.status(201).json({
    code: 201,
    message: '通知规则创建成功',
    data: {
      ...alert,
      condition: JSON.parse(alert.condition),
      channels: JSON.parse(alert.channels),
      schedule: alert.schedule ? JSON.parse(alert.schedule) : null,
    },
    timestamp: Date.now(),
  });
});

/**
 * 更新通知规则
 * @route PUT /api/alerts/:id
 */
router.put('/:id', authMiddleware, async (req, res) => {
  const { id } = req.params;
  const params = createAlertSchema.partial().parse(req.body);

  const existingAlert = await prisma.alert.findFirst({
    where: { id, userId: req.user!.id },
  });

  if (!existingAlert) {
    throw Errors.NOT_FOUND('通知规则');
  }

  const updateData: Record<string, unknown> = {};
  if (params.name) updateData.name = params.name;
  if (params.description !== undefined) updateData.description = params.description;
  if (params.topicId !== undefined) updateData.topicId = params.topicId;
  if (params.condition) updateData.condition = JSON.stringify(params.condition);
  if (params.channels) updateData.channels = JSON.stringify(params.channels);
  if (params.schedule !== undefined) updateData.schedule = params.schedule ? JSON.stringify(params.schedule) : null;
  if (params.isActive !== undefined) updateData.isActive = params.isActive;

  const alert = await prisma.alert.update({
    where: { id },
    data: updateData,
  });

  res.json({
    code: 200,
    message: '通知规则更新成功',
    data: alert,
    timestamp: Date.now(),
  });
});

/**
 * 删除通知规则
 * @route DELETE /api/alerts/:id
 */
router.delete('/:id', authMiddleware, async (req, res) => {
  const { id } = req.params;

  const existingAlert = await prisma.alert.findFirst({
    where: { id, userId: req.user!.id },
  });

  if (!existingAlert) {
    throw Errors.NOT_FOUND('通知规则');
  }

  await prisma.alert.delete({ where: { id } });

  res.json({
    code: 200,
    message: '通知规则删除成功',
    data: null,
    timestamp: Date.now(),
  });
});

/**
 * 切换通知规则状态
 * @route POST /api/alerts/:id/toggle
 */
router.post('/:id/toggle', authMiddleware, async (req, res) => {
  const { id } = req.params;

  const alert = await prisma.alert.findFirst({
    where: { id, userId: req.user!.id },
  });

  if (!alert) {
    throw Errors.NOT_FOUND('通知规则');
  }

  const updatedAlert = await prisma.alert.update({
    where: { id },
    data: { isActive: !alert.isActive },
  });

  res.json({
    code: 200,
    message: updatedAlert.isActive ? '通知规则已启用' : '通知规则已禁用',
    data: updatedAlert,
    timestamp: Date.now(),
  });
});

export default router;
