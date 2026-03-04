import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma.js';
import topicRoutes from '../routes/topics.js';
import { authMiddleware } from '../middleware/auth.js';

const app = express();
app.use(express.json());
app.use('/api/topics', authMiddleware, topicRoutes);

const JWT_SECRET = process.env.JWT_SECRET || 'test-secret';
let testUser: { id: string; email: string; username: string; role: string };
let testToken: string;

/**
 * 话题路由测试
 */
describe('Topic Routes', () => {
  beforeAll(async () => {
    await prisma.$connect();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  beforeEach(async () => {
    // 清理测试数据
    await prisma.notification.deleteMany();
    await prisma.alert.deleteMany();
    await prisma.topic.deleteMany();
    await prisma.user.deleteMany();

    // 创建测试用户
    const passwordHash = await bcrypt.hash('password123', 10);
    const user = await prisma.user.create({
      data: {
        email: 'test@example.com',
        username: 'testuser',
        passwordHash,
      },
    });

    testUser = {
      id: user.id,
      email: user.email,
      username: user.username,
      role: user.role,
    };

    testToken = jwt.sign(testUser, JWT_SECRET, { expiresIn: '1h' });
  });

  /**
   * 获取话题列表测试
   */
  describe('GET /api/topics', () => {
    it('应该返回空列表', async () => {
      const response = await request(app)
        .get('/api/topics')
        .set('Authorization', `Bearer ${testToken}`);

      expect(response.status).toBe(200);
      expect(response.body.data.list).toHaveLength(0);
      expect(response.body.data.total).toBe(0);
    });

    it('应该返回话题列表', async () => {
      // 创建测试话题
      await prisma.topic.create({
        data: {
          name: '测试话题',
          keywords: JSON.stringify(['AI', 'GPT']),
          userId: testUser.id,
        },
      });

      const response = await request(app)
        .get('/api/topics')
        .set('Authorization', `Bearer ${testToken}`);

      expect(response.status).toBe(200);
      expect(response.body.data.list).toHaveLength(1);
      expect(response.body.data.list[0].name).toBe('测试话题');
    });
  });

  /**
   * 创建话题测试
   */
  describe('POST /api/topics', () => {
    it('应该成功创建话题', async () => {
      const response = await request(app)
        .post('/api/topics')
        .set('Authorization', `Bearer ${testToken}`)
        .send({
          name: '新话题',
          description: '话题描述',
          keywords: ['AI', 'LLM'],
        });

      expect(response.status).toBe(201);
      expect(response.body.data.name).toBe('新话题');
    });

    it('应该拒绝空名称', async () => {
      const response = await request(app)
        .post('/api/topics')
        .set('Authorization', `Bearer ${testToken}`)
        .send({
          name: '',
          keywords: ['AI'],
        });

      expect(response.status).toBe(400);
    });

    it('应该拒绝空关键词', async () => {
      const response = await request(app)
        .post('/api/topics')
        .set('Authorization', `Bearer ${testToken}`)
        .send({
          name: '测试话题',
          keywords: [],
        });

      expect(response.status).toBe(400);
    });
  });

  /**
   * 更新话题测试
   */
  describe('PUT /api/topics/:id', () => {
    it('应该成功更新话题', async () => {
      const topic = await prisma.topic.create({
        data: {
          name: '原名称',
          keywords: JSON.stringify(['AI']),
          userId: testUser.id,
        },
      });

      const response = await request(app)
        .put(`/api/topics/${topic.id}`)
        .set('Authorization', `Bearer ${testToken}`)
        .send({
          name: '新名称',
          keywords: ['AI', 'GPT'],
        });

      expect(response.status).toBe(200);
      expect(response.body.data.name).toBe('新名称');
    });

    it('应该拒绝更新不存在的话题', async () => {
      const response = await request(app)
        .put('/api/topics/nonexistent')
        .set('Authorization', `Bearer ${testToken}`)
        .send({
          name: '新名称',
        });

      expect(response.status).toBe(404);
    });
  });

  /**
   * 删除话题测试
   */
  describe('DELETE /api/topics/:id', () => {
    it('应该成功删除话题', async () => {
      const topic = await prisma.topic.create({
        data: {
          name: '待删除话题',
          keywords: JSON.stringify(['AI']),
          userId: testUser.id,
        },
      });

      const response = await request(app)
        .delete(`/api/topics/${topic.id}`)
        .set('Authorization', `Bearer ${testToken}`);

      expect(response.status).toBe(200);

      // 验证已删除
      const deleted = await prisma.topic.findUnique({
        where: { id: topic.id },
      });
      expect(deleted).toBeNull();
    });
  });

  /**
   * 切换话题状态测试
   */
  describe('POST /api/topics/:id/toggle', () => {
    it('应该成功切换话题状态', async () => {
      const topic = await prisma.topic.create({
        data: {
          name: '测试话题',
          keywords: JSON.stringify(['AI']),
          userId: testUser.id,
          isActive: true,
        },
      });

      const response = await request(app)
        .post(`/api/topics/${topic.id}/toggle`)
        .set('Authorization', `Bearer ${testToken}`);

      expect(response.status).toBe(200);
      expect(response.body.data.isActive).toBe(false);
    });
  });
});
