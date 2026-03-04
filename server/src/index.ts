import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { rateLimit } from 'express-rate-limit';

import authRoutes from './routes/auth.js';
import topicRoutes from './routes/topics.js';
import contentRoutes from './routes/contents.js';
import alertRoutes from './routes/alerts.js';
import sourceRoutes from './routes/sources.js';
import notificationRoutes from './routes/notifications.js';
import { errorHandler } from './middleware/error.js';
import { setupSocket } from './lib/socket.js';
import { startScheduler } from './services/scheduler.js';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.NODE_ENV === 'production' ? false : ['http://localhost:5173'],
    credentials: true,
  },
});

// 中间件
app.use(cors({
  origin: process.env.NODE_ENV === 'production' ? false : ['http://localhost:5173'],
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 速率限制
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { code: 429, message: '请求过于频繁，请稍后再试' },
});
app.use('/api', limiter);

// 路由
app.use('/api/auth', authRoutes);
app.use('/api/topics', topicRoutes);
app.use('/api/contents', contentRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/sources', sourceRoutes);
app.use('/api/notifications', notificationRoutes);

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 错误处理
app.use(errorHandler);

// 初始化 Socket.io
setupSocket(io);

// 启动定时任务调度器
startScheduler();

const PORT = process.env.PORT || 3000;

httpServer.listen(PORT, () => {
  console.log(`🚀 Hot Monitor 服务已启动: http://localhost:${PORT}`);
  console.log(`📊 环境: ${process.env.NODE_ENV || 'development'}`);
});

export { io };
