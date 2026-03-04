import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { authMiddleware, adminMiddleware } from '../middleware/auth.js';
import { Errors } from '../middleware/error.js';

const router = Router();

/**
 * 获取数据源列表
 * @route GET /api/sources
 */
router.get('/', authMiddleware, async (req, res) => {
  const sources = await prisma.source.findMany({
    orderBy: { name: 'asc' },
    include: {
      _count: {
        select: { contents: true, topics: true },
      },
    },
  });

  res.json({
    code: 200,
    message: 'success',
    data: sources.map(source => ({
      ...source,
      config: JSON.parse(source.config),
      contentCount: source._count.contents,
      topicCount: source._count.topics,
    })),
    timestamp: Date.now(),
  });
});

/**
 * 获取数据源状态
 * @route GET /api/sources/:type/status
 */
router.get('/:type/status', authMiddleware, async (req, res) => {
  const { type } = req.params;

  const source = await prisma.source.findUnique({
    where: { type: type as any },
  });

  if (!source) {
    throw Errors.NOT_FOUND('数据源');
  }

  res.json({
    code: 200,
    message: 'success',
    data: {
      type: source.type,
      name: source.name,
      isActive: source.isActive,
      lastSyncAt: source.lastSyncAt,
      syncStatus: source.syncStatus,
      errorMessage: source.errorMessage,
    },
    timestamp: Date.now(),
  });
});

/**
 * 创建数据源（管理员）
 * @route POST /api/sources
 */
router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
  const { name, type, config } = req.body;

  const existingSource = await prisma.source.findUnique({
    where: { type },
  });

  if (existingSource) {
    throw Errors.CONFLICT('该数据源类型已存在');
  }

  const source = await prisma.source.create({
    data: {
      name,
      type,
      config: JSON.stringify(config || {}),
    },
  });

  res.status(201).json({
    code: 201,
    message: '数据源创建成功',
    data: source,
    timestamp: Date.now(),
  });
});

/**
 * 更新数据源（管理员）
 * @route PUT /api/sources/:id
 */
router.put('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  const { id } = req.params;
  const { name, config, isActive } = req.body;

  const source = await prisma.source.update({
    where: { id },
    data: {
      name,
      config: config ? JSON.stringify(config) : undefined,
      isActive,
    },
  });

  res.json({
    code: 200,
    message: '数据源更新成功',
    data: source,
    timestamp: Date.now(),
  });
});

/**
 * 初始化默认数据源
 * @route POST /api/sources/init
 */
router.post('/init', authMiddleware, adminMiddleware, async (req, res) => {
  const defaultSources = [
    { name: 'Twitter', type: 'TWITTER', config: { apiVersion: 'v2' } },
    { name: '微博', type: 'WEIBO', config: {} },
    { name: 'HackerNews', type: 'HACKERNEWS', config: {} },
    { name: 'Bilibili', type: 'BILIBILI', config: {} },
    { name: 'Reddit', type: 'REDDIT', config: {} },
    { name: '知乎', type: 'ZHIHU', config: {} },
    { name: '掘金', type: 'JUEJIN', config: {} },
    { name: 'V2EX', type: 'V2EX', config: {} },
    { name: 'RSS', type: 'RSS', config: {} },
  ];

  let created = 0;
  for (const source of defaultSources) {
    const existing = await prisma.source.findUnique({
      where: { type: source.type as any },
    });
    if (!existing) {
      await prisma.source.create({
        data: {
          name: source.name,
          type: source.type as any,
          config: JSON.stringify(source.config),
        },
      });
      created++;
    }
  }

  res.json({
    code: 200,
    message: `已初始化 ${created} 个数据源`,
    data: { created },
    timestamp: Date.now(),
  });
});

export default router;
