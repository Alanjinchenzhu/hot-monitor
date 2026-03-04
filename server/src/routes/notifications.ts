import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { authMiddleware } from '../middleware/auth.js';
import { Errors } from '../middleware/error.js';
import { paginationSchema } from '../types/index.js';

const router = Router();

/**
 * 获取通知历史
 * @route GET /api/notifications
 */
router.get('/', authMiddleware, async (req, res) => {
  const { page, pageSize } = paginationSchema.parse(req.query);
  const { status, type } = req.query;

  const where: Record<string, unknown> = { userId: req.user!.id };

  if (status) {
    where.status = status;
  }

  if (type) {
    where.type = type;
  }

  const [list, total] = await Promise.all([
    prisma.notification.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      include: {
        content: {
          select: { id: true, title: true, sourceType: true },
        },
        alert: {
          select: { id: true, name: true },
        },
      },
    }),
    prisma.notification.count({ where }),
  ]);

  res.json({
    code: 200,
    message: 'success',
    data: { list, total, page, pageSize },
    timestamp: Date.now(),
  });
});

/**
 * 获取未读通知数量
 * @route GET /api/notifications/unread-count
 */
router.get('/unread-count', authMiddleware, async (req, res) => {
  const count = await prisma.notification.count({
    where: {
      userId: req.user!.id,
      status: 'PENDING',
    },
  });

  res.json({
    code: 200,
    message: 'success',
    data: { count },
    timestamp: Date.now(),
  });
});

/**
 * 标记通知为已读
 * @route PUT /api/notifications/:id/read
 */
router.put('/:id/read', authMiddleware, async (req, res) => {
  const { id } = req.params;

  const notification = await prisma.notification.findFirst({
    where: { id, userId: req.user!.id },
  });

  if (!notification) {
    throw Errors.NOT_FOUND('通知');
  }

  await prisma.notification.update({
    where: { id },
    data: { status: 'SENT', sentAt: new Date() },
  });

  res.json({
    code: 200,
    message: '已标记为已读',
    data: null,
    timestamp: Date.now(),
  });
});

/**
 * 标记所有通知为已读
 * @route PUT /api/notifications/read-all
 */
router.put('/read-all', authMiddleware, async (req, res) => {
  const result = await prisma.notification.updateMany({
    where: {
      userId: req.user!.id,
      status: 'PENDING',
    },
    data: {
      status: 'SENT',
      sentAt: new Date(),
    },
  });

  res.json({
    code: 200,
    message: `已标记 ${result.count} 条通知为已读`,
    data: { count: result.count },
    timestamp: Date.now(),
  });
});

/**
 * 删除通知
 * @route DELETE /api/notifications/:id
 */
router.delete('/:id', authMiddleware, async (req, res) => {
  const { id } = req.params;

  const notification = await prisma.notification.findFirst({
    where: { id, userId: req.user!.id },
  });

  if (!notification) {
    throw Errors.NOT_FOUND('通知');
  }

  await prisma.notification.delete({ where: { id } });

  res.json({
    code: 200,
    message: '通知删除成功',
    data: null,
    timestamp: Date.now(),
  });
});

export default router;
