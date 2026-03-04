import { Server, Socket } from 'socket.io';
import { prisma } from './prisma.js';

interface SocketData {
  userId: string;
  rooms: Set<string>;
}

const userSockets = new Map<string, Set<string>>();
const ioInstance: { current: Server | null } = { current: null };

/**
 * 设置 Socket.io 服务
 */
export function setupSocket(io: Server) {
  ioInstance.current = io;

  io.on('connection', (socket: Socket) => {
    console.log(`[Socket] 客户端连接: ${socket.id}`);

    // 用户认证
    socket.on('auth', async (token: string) => {
      try {
        // 简单验证，实际应使用 JWT 验证
        const userId = token; // TODO: JWT 验证
        
        socket.data.userId = userId;
        
        // 加入用户专属房间
        socket.join(`user:${userId}`);
        
        // 记录用户连接
        if (!userSockets.has(userId)) {
          userSockets.set(userId, new Set());
        }
        userSockets.get(userId)!.add(socket.id);

        socket.emit('auth:success', { userId });
        console.log(`[Socket] 用户认证成功: ${userId}`);
      } catch (error) {
        socket.emit('auth:error', { message: '认证失败' });
      }
    });

    // 订阅话题
    socket.on('subscribe:topic', async (topicId: string) => {
      if (!socket.data.userId) {
        socket.emit('error', { message: '请先认证' });
        return;
      }

      // 验证话题归属
      const topic = await prisma.topic.findFirst({
        where: { id: topicId, userId: socket.data.userId },
      });

      if (!topic) {
        socket.emit('error', { message: '话题不存在' });
        return;
      }

      socket.join(`topic:${topicId}`);
      socket.emit('subscribe:success', { topicId });
      console.log(`[Socket] 订阅话题: ${topicId}`);
    });

    // 取消订阅话题
    socket.on('unsubscribe:topic', (topicId: string) => {
      socket.leave(`topic:${topicId}`);
      socket.emit('unsubscribe:success', { topicId });
    });

    // 断开连接
    socket.on('disconnect', () => {
      const userId = socket.data.userId;
      if (userId && userSockets.has(userId)) {
        userSockets.get(userId)!.delete(socket.id);
        if (userSockets.get(userId)!.size === 0) {
          userSockets.delete(userId);
        }
      }
      console.log(`[Socket] 客户端断开: ${socket.id}`);
    });
  });
}

/**
 * 推送新内容给用户
 */
export async function pushNewContent(userId: string, content: any) {
  if (!ioInstance.current) return;

  ioInstance.current.to(`user:${userId}`).emit('content:new', content);
}

/**
 * 推送内容到话题订阅者
 */
export async function pushToTopic(topicId: string, content: any) {
  if (!ioInstance.current) return;

  ioInstance.current.to(`topic:${topicId}`).emit('content:update', content);
}

/**
 * 推送告警通知
 */
export async function pushAlert(userId: string, alert: any) {
  if (!ioInstance.current) return;

  ioInstance.current.to(`user:${userId}`).emit('alert:trigger', alert);
}

/**
 * 推送系统通知
 */
export async function pushSystemNotice(userId: string, notice: any) {
  if (!ioInstance.current) return;

  ioInstance.current.to(`user:${userId}`).emit('system:notice', notice);
}

/**
 * 广播系统消息
 */
export async function broadcastSystem(message: string) {
  if (!ioInstance.current) return;

  ioInstance.current.emit('system:broadcast', { message, timestamp: Date.now() });
}

export { ioInstance };
