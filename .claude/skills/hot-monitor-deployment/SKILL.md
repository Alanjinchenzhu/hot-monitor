---
name: hot-monitor-deployment
description: Hot Monitor 项目部署规范。适用于 Docker 容器化部署。当用户要求部署、构建、配置 Docker 时，必须使用此 skill。触发关键词：部署、docker、build、生产环境。
---

# Hot Monitor 部署规范

## 一、构建命令

### 1.1 前端构建

```bash
cd frontend
npm run build
```

构建产物：`frontend/dist/`

### 1.2 后端构建

```bash
cd backend
npm run build
```

构建产物：`backend/dist/`

### 1.3 数据库迁移

```bash
cd backend
npx prisma migrate deploy
npx prisma generate
```

---

## 二、Docker 部署

### 2.1 Dockerfile 模板

```dockerfile
# 后端 Dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
COPY prisma ./prisma/
RUN npm ci
COPY . .
RUN npx prisma generate
RUN npm run build

FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/package.json ./

EXPOSE 3000
CMD ["npm", "run", "start"]
```

### 2.2 Docker Compose

```yaml
version: '3.8'

services:
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    ports:
      - "80:80"
    depends_on:
      - backend
    environment:
      - VITE_API_URL=http://backend:3000

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "3000:3000"
    volumes:
      - ./data:/app/data
    environment:
      - NODE_ENV=production
      - DATABASE_URL=file:./data/prod.db
      - JWT_SECRET=${JWT_SECRET}
      - OPENROUTER_API_KEY=${OPENROUTER_API_KEY}
```

### 2.3 Docker 命令

```bash
# 构建镜像
docker build -t hot-monitor:latest .

# 运行容器
docker run -d \
  --name hot-monitor \
  -p 3000:3000 \
  -v $(pwd)/data:/app/data \
  -e NODE_ENV=production \
  hot-monitor:latest

# 使用 Docker Compose
docker-compose up -d
docker-compose down
docker-compose logs -f
```

---

## 三、环境配置

### 3.1 环境变量

```bash
# .env.production
NODE_ENV=production
PORT=3000

# 数据库
DATABASE_URL=file:./data/prod.db

# JWT
JWT_SECRET=your-production-secret-key

# OpenRouter AI
OPENROUTER_API_KEY=your-api-key

# 可选：邮件通知
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=noreply@example.com
SMTP_PASS=your-password
```

### 3.2 环境检查清单

部署前必须确认：

- [ ] 环境变量已正确配置
- [ ] 数据库迁移已执行
- [ ] 静态资源已构建
- [ ] 日志目录已创建
- [ ] 健康检查接口正常
- [ ] 敏感信息未提交到代码库

---

## 四、健康检查

### 4.1 健康检查接口

```typescript
// backend/src/routes/health.ts
import { Router } from 'express';

const router = Router();

router.get('/health', async (req, res) => {
  try {
    // 检查数据库连接
    await prisma.$queryRaw`SELECT 1`;
    
    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    });
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      error: 'Database connection failed',
    });
  }
});

export default router;
```

### 4.2 Docker 健康检查

```dockerfile
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3000/health || exit 1
```

---

## 五、日志管理

### 5.1 日志配置

```typescript
// backend/src/utils/logger.ts
import winston from 'winston';

export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
  ],
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple(),
  }));
}
```

### 5.2 日志查看

```bash
# Docker 容器日志
docker logs hot-monitor -f --tail 100

# 应用日志文件
tail -f logs/combined.log
```

---

## 六、常用命令速查

| 命令 | 用途 |
|------|------|
| `npm run build` | 构建生产版本 |
| `docker-compose up -d` | 启动所有服务 |
| `docker-compose down` | 停止所有服务 |
| `docker-compose logs -f` | 查看实时日志 |
| `docker ps` | 查看运行中的容器 |
| `docker stats` | 查看容器资源使用 |

---

## 七、故障排查

### 7.1 常见问题

| 问题 | 解决方案 |
|------|---------|
| 容器启动失败 | 检查环境变量和日志 |
| 数据库连接失败 | 检查 DATABASE_URL 配置 |
| 端口被占用 | 修改端口映射或停止占用进程 |
| 内存不足 | 调整 Docker 内存限制 |

### 7.2 排查命令

```bash
# 查看容器状态
docker ps -a

# 查看容器日志
docker logs hot-monitor --tail 200

# 进入容器调试
docker exec -it hot-monitor sh

# 查看资源使用
docker stats hot-monitor
```
