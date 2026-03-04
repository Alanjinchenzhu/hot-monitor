import cron from 'node-cron';
import { prisma } from '../lib/prisma.js';
import { aiService } from './ai.js';
import { pushNewContent, pushToTopic, pushAlert } from '../lib/socket.js';

/**
 * 启动定时任务调度器
 */
export function startScheduler() {
  console.log('[Scheduler] 启动定时任务调度器...');

  // 每分钟检查采集任务
  cron.schedule('* * * * *', runCollectionTasks);

  // 每5分钟检查通知规则
  cron.schedule('*/5 * * * *', checkAlertRules);

  // 每小时清理过期数据
  cron.schedule('0 * * * *', cleanupOldData);

  console.log('[Scheduler] 定时任务已启动');
}

/**
 * 执行采集任务
 */
async function runCollectionTasks() {
  const now = new Date();
  
  const tasks = await prisma.collectionTask.findMany({
    where: {
      isActive: true,
      nextRunAt: { lte: now },
    },
  });

  for (const task of tasks) {
    try {
      await prisma.collectionTask.update({
        where: { id: task.id },
        data: { status: 'RUNNING' },
      });

      // 执行采集（这里需要根据 sourceType 调用不同的采集器）
      const results = await collectContent(task.sourceType, task.query);

      // 保存结果
      for (const item of results) {
        const content = await prisma.content.create({
          data: {
            title: item.title,
            summary: item.summary,
            originalText: item.content,
            sourceUrl: item.url,
            sourceType: task.sourceType,
            sourceId: item.id,
            author: item.author,
            publishedAt: item.publishedAt,
          },
        });

        // AI 分析
        const analysis = await aiService.analyzeContent(
          item.title,
          item.content,
          []
        );

        await prisma.content.update({
          where: { id: content.id },
          data: {
            relevanceScore: analysis.relevanceScore,
            importanceLevel: analysis.importanceLevel,
            sentiment: analysis.sentiment,
            keywords: JSON.stringify(analysis.keywords),
            summary: analysis.summary,
            isVerified: analysis.isVerified,
          },
        });

        // 推送新内容
        if (analysis.relevanceScore >= 0.7) {
          await pushNewContent('all', content);
        }
      }

      // 更新任务状态
      await prisma.collectionTask.update({
        where: { id: task.id },
        data: {
          status: 'COMPLETED',
          lastRunAt: now,
          nextRunAt: new Date(now.getTime() + task.interval * 60 * 1000),
        },
      });

      // 记录结果
      await prisma.collectionResult.create({
        data: {
          taskId: task.id,
          itemCount: results.length,
          status: 'COMPLETED',
          finishedAt: new Date(),
        },
      });
    } catch (error) {
      console.error(`[Scheduler] 任务执行失败: ${task.id}`, error);
      
      await prisma.collectionTask.update({
        where: { id: task.id },
        data: { status: 'FAILED' },
      });
    }
  }
}

/**
 * 检查通知规则
 */
async function checkAlertRules() {
  const alerts = await prisma.alert.findMany({
    where: { isActive: true },
    include: { topic: true },
  });

  for (const alert of alerts) {
    try {
      const condition = JSON.parse(alert.condition);
      const channels = JSON.parse(alert.channels);

      // 查找符合条件的新内容
      const contents = await prisma.content.findMany({
        where: {
          collectedAt: { gte: new Date(Date.now() - 5 * 60 * 1000) },
          topicId: alert.topicId,
          relevanceScore: condition.minRelevanceScore 
            ? { gte: condition.minRelevanceScore } 
            : undefined,
          importanceLevel: condition.minImportanceLevel 
            ? { gte: condition.minImportanceLevel } 
            : undefined,
        },
        take: 10,
      });

      for (const content of contents) {
        // 检查是否已发送过通知
        const existingNotification = await prisma.notification.findFirst({
          where: {
            contentId: content.id,
            alertId: alert.id,
          },
        });

        if (existingNotification) continue;

        // 发送通知
        for (const channel of channels) {
          await sendNotification(
            alert.userId,
            channel,
            content,
            alert
          );
        }
      }
    } catch (error) {
      console.error(`[Scheduler] 规则检查失败: ${alert.id}`, error);
    }
  }
}

/**
 * 发送通知
 */
async function sendNotification(
  userId: string,
  channel: string,
  content: any,
  alert: any
) {
  const notification = await prisma.notification.create({
    data: {
      type: channel.toUpperCase() as any,
      status: 'PENDING',
      contentData: JSON.stringify({
        title: content.title,
        summary: content.summary,
        url: content.sourceUrl,
        alertName: alert.name,
      }),
      userId,
      contentId: content.id,
      alertId: alert.id,
    },
  });

  try {
    switch (channel) {
      case 'websocket':
        await pushAlert(userId, {
          id: notification.id,
          content,
          alert,
        });
        break;

      case 'email':
        // TODO: 实现邮件发送
        console.log(`[Notification] 发送邮件通知: ${userId}`);
        break;

      case 'webhook':
        // TODO: 实现 Webhook 调用
        console.log(`[Notification] 发送 Webhook 通知: ${userId}`);
        break;
    }

    await prisma.notification.update({
      where: { id: notification.id },
      data: { status: 'SENT', sentAt: new Date() },
    });
  } catch (error) {
    await prisma.notification.update({
      where: { id: notification.id },
      data: { status: 'FAILED', error: String(error) },
    });
  }
}

/**
 * 清理过期数据
 */
async function cleanupOldData() {
  const retentionDays = 30;
  const cutoffDate = new Date(Date.now() - retentionDays * 24 * 60 * 60 * 1000);

  // 清理旧通知
  await prisma.notification.deleteMany({
    where: {
      createdAt: { lt: cutoffDate },
      status: 'SENT',
    },
  });

  console.log(`[Scheduler] 已清理 ${retentionDays} 天前的数据`);
}

/**
 * 采集内容（模拟实现）
 */
async function collectContent(sourceType: string, query: string): Promise<any[]> {
  // TODO: 实现真实的数据源采集
  console.log(`[Collector] 采集 ${sourceType}: ${query}`);
  return [];
}
