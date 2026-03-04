import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { authMiddleware } from '../middleware/auth.js';
import { Errors } from '../middleware/error.js';
import { createTopicSchema, updateTopicSchema, paginationSchema } from '../types/index.js';

const router = Router();

/**
 * 获取话题列表
 * @route GET /api/topics
 */
router.get('/', authMiddleware, async (req, res) => {
  const { page, pageSize } = paginationSchema.parse(req.query);

  const [list, total] = await Promise.all([
    prisma.topic.findMany({
      where: { userId: req.user!.id },
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      include: {
        sources: {
          include: {
            source: true,
          },
        },
        _count: {
          select: { contents: true, alerts: true },
        },
      },
    }),
    prisma.topic.count({ where: { userId: req.user!.id } }),
  ]);

  res.json({
    code: 200,
    message: 'success',
    data: {
      list: list.map(topic => ({
        ...topic,
        keywords: JSON.parse(topic.keywords),
        sourceCount: topic.sources.length,
        contentCount: topic._count.contents,
        alertCount: topic._count.alerts,
      })),
      total,
      page,
      pageSize,
    },
    timestamp: Date.now(),
  });
});

/**
 * 获取话题详情
 * @route GET /api/topics/:id
 */
router.get('/:id', authMiddleware, async (req, res) => {
  const { id } = req.params;

  const topic = await prisma.topic.findFirst({
    where: { id, userId: req.user!.id },
    include: {
      sources: {
        include: {
          source: true,
        },
      },
      alerts: true,
      _count: {
        select: { contents: true },
      },
    },
  });

  if (!topic) {
    throw Errors.NOT_FOUND('话题');
  }

  res.json({
    code: 200,
    message: 'success',
    data: {
      ...topic,
      keywords: JSON.parse(topic.keywords),
    },
    timestamp: Date.now(),
  });
});

/**
 * 创建话题
 * @route POST /api/topics
 */
router.post('/', authMiddleware, async (req, res) => {
  const params = createTopicSchema.parse(req.body);

  const topic = await prisma.topic.create({
    data: {
      name: params.name,
      description: params.description,
      keywords: JSON.stringify(params.keywords),
      userId: req.user!.id,
    },
  });

  // 关联数据源
  if (params.sourceIds && params.sourceIds.length > 0) {
    await prisma.topicSource.createMany({
      data: params.sourceIds.map(sourceId => ({
        topicId: topic.id,
        sourceId,
      })),
    });
  }

  res.status(201).json({
    code: 201,
    message: '话题创建成功',
    data: topic,
    timestamp: Date.now(),
  });
});

/**
 * 更新话题
 * @route PUT /api/topics/:id
 */
router.put('/:id', authMiddleware, async (req, res) => {
  const { id } = req.params;
  const params = updateTopicSchema.parse(req.body);

  const existingTopic = await prisma.topic.findFirst({
    where: { id, userId: req.user!.id },
  });

  if (!existingTopic) {
    throw Errors.NOT_FOUND('话题');
  }

  const updateData: Record<string, unknown> = {};
  if (params.name) updateData.name = params.name;
  if (params.description !== undefined) updateData.description = params.description;
  if (params.keywords) updateData.keywords = JSON.stringify(params.keywords);
  if (params.isActive !== undefined) updateData.isActive = params.isActive;

  const topic = await prisma.topic.update({
    where: { id },
    data: updateData,
  });

  // 更新数据源关联
  if (params.sourceIds) {
    await prisma.topicSource.deleteMany({ where: { topicId: id } });
    if (params.sourceIds.length > 0) {
      await prisma.topicSource.createMany({
        data: params.sourceIds.map(sourceId => ({
          topicId: id,
          sourceId,
        })),
      });
    }
  }

  res.json({
    code: 200,
    message: '话题更新成功',
    data: topic,
    timestamp: Date.now(),
  });
});

/**
 * 删除话题
 * @route DELETE /api/topics/:id
 */
router.delete('/:id', authMiddleware, async (req, res) => {
  const { id } = req.params;

  const existingTopic = await prisma.topic.findFirst({
    where: { id, userId: req.user!.id },
  });

  if (!existingTopic) {
    throw Errors.NOT_FOUND('话题');
  }

  await prisma.topic.delete({ where: { id } });

  res.json({
    code: 200,
    message: '话题删除成功',
    data: null,
    timestamp: Date.now(),
  });
});

/**
 * 切换话题状态
 * @route POST /api/topics/:id/toggle
 */
router.post('/:id/toggle', authMiddleware, async (req, res) => {
  const { id } = req.params;

  const topic = await prisma.topic.findFirst({
    where: { id, userId: req.user!.id },
  });

  if (!topic) {
    throw Errors.NOT_FOUND('话题');
  }

  const updatedTopic = await prisma.topic.update({
    where: { id },
    data: { isActive: !topic.isActive },
  });

  res.json({
    code: 200,
    message: updatedTopic.isActive ? '话题已启用' : '话题已禁用',
    data: updatedTopic,
    timestamp: Date.now(),
  });
});

export default router;
