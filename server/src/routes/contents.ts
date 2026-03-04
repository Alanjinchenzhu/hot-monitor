import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { authMiddleware } from '../middleware/auth.js';
import { Errors } from '../middleware/error.js';
import { contentQuerySchema } from '../types/index.js';

const router = Router();

/**
 * 获取内容列表
 * @route GET /api/contents
 */
router.get('/', authMiddleware, async (req, res) => {
  const params = contentQuerySchema.parse(req.query);

  const where: Record<string, unknown> = {};

  // 关键词搜索
  if (params.keyword) {
    where.OR = [
      { title: { contains: params.keyword } },
      { summary: { contains: params.keyword } },
    ];
  }

  // 数据源类型筛选
  if (params.sourceType) {
    where.sourceType = params.sourceType;
  }

  // 话题筛选
  if (params.topicId) {
    where.topicId = params.topicId;
  }

  // 情感筛选
  if (params.sentiment) {
    where.sentiment = params.sentiment;
  }

  // 时间范围筛选
  if (params.startDate || params.endDate) {
    where.collectedAt = {};
    if (params.startDate) {
      (where.collectedAt as Record<string, unknown>).gte = new Date(params.startDate);
    }
    if (params.endDate) {
      (where.collectedAt as Record<string, unknown>).lte = new Date(params.endDate);
    }
  }

  const [list, total] = await Promise.all([
    prisma.content.findMany({
      where,
      skip: (params.page - 1) * params.pageSize,
      take: params.pageSize,
      orderBy: { [params.sortBy]: params.sortOrder },
      include: {
        topic: {
          select: { id: true, name: true },
        },
      },
    }),
    prisma.content.count({ where }),
  ]);

  res.json({
    code: 200,
    message: 'success',
    data: {
      list: list.map(content => ({
        ...content,
        keywords: content.keywords ? JSON.parse(content.keywords) : [],
      })),
      total,
      page: params.page,
      pageSize: params.pageSize,
    },
    timestamp: Date.now(),
  });
});

/**
 * 获取内容详情
 * @route GET /api/contents/:id
 */
router.get('/:id', authMiddleware, async (req, res) => {
  const { id } = req.params;

  const content = await prisma.content.findUnique({
    where: { id },
    include: {
      topic: {
        select: { id: true, name: true },
      },
    },
  });

  if (!content) {
    throw Errors.NOT_FOUND('内容');
  }

  res.json({
    code: 200,
    message: 'success',
    data: {
      ...content,
      keywords: content.keywords ? JSON.parse(content.keywords) : [],
    },
    timestamp: Date.now(),
  });
});

/**
 * 获取热门内容
 * @route GET /api/contents/trending
 */
router.get('/trending/list', authMiddleware, async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 10, 50);

  const contents = await prisma.content.findMany({
    where: {
      relevanceScore: { gte: 0.7 },
      collectedAt: {
        gte: new Date(Date.now() - 24 * 60 * 60 * 1000), // 最近24小时
      },
    },
    take: limit,
    orderBy: [
      { importanceLevel: 'desc' },
      { relevanceScore: 'desc' },
    ],
    include: {
      topic: {
        select: { id: true, name: true },
      },
    },
  });

  res.json({
    code: 200,
    message: 'success',
    data: contents.map(content => ({
      ...content,
      keywords: content.keywords ? JSON.parse(content.keywords) : [],
    })),
    timestamp: Date.now(),
  });
});

/**
 * 获取内容统计
 * @route GET /api/contents/stats
 */
router.get('/stats/overview', authMiddleware, async (req, res) => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

  const [totalCount, todayCount, weekCount, sourceStats, sentimentStats] = await Promise.all([
    prisma.content.count(),
    prisma.content.count({
      where: { collectedAt: { gte: today } },
    }),
    prisma.content.count({
      where: { collectedAt: { gte: weekAgo } },
    }),
    prisma.content.groupBy({
      by: ['sourceType'],
      _count: { id: true },
      where: { collectedAt: { gte: weekAgo } },
    }),
    prisma.content.groupBy({
      by: ['sentiment'],
      _count: { id: true },
      where: { collectedAt: { gte: weekAgo } },
    }),
  ]);

  res.json({
    code: 200,
    message: 'success',
    data: {
      totalCount,
      todayCount,
      weekCount,
      sourceStats: sourceStats.map(s => ({
        sourceType: s.sourceType,
        count: s._count.id,
      })),
      sentimentStats: sentimentStats.map(s => ({
        sentiment: s.sentiment,
        count: s._count.id,
      })),
    },
    timestamp: Date.now(),
  });
});

export default router;
