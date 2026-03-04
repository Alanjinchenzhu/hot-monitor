import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';

/**
 * 应用错误类
 * @description 统一错误处理类
 */
export class AppError extends Error {
  constructor(
    public message: string,
    public code: string = 'UNKNOWN_ERROR',
    public statusCode: number = 500
  ) {
    super(message);
    this.name = 'AppError';
  }
}

/**
 * 预定义错误
 */
export const Errors = {
  NOT_FOUND: (resource: string) => new AppError(`${resource}不存在`, 'NOT_FOUND', 404),
  INVALID_PARAMS: (detail: string) => new AppError(`参数错误: ${detail}`, 'INVALID_PARAMS', 400),
  UNAUTHORIZED: () => new AppError('未授权，请先登录', 'UNAUTHORIZED', 401),
  FORBIDDEN: () => new AppError('禁止访问', 'FORBIDDEN', 403),
  CONFLICT: (message: string) => new AppError(message, 'CONFLICT', 409),
};

/**
 * 全局错误处理中间件
 */
export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) {
  console.error('Error:', err);

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      code: err.statusCode,
      message: err.message,
      data: null,
      timestamp: Date.now(),
    });
  }

  if (err instanceof ZodError) {
    return res.status(400).json({
      code: 400,
      message: '参数验证失败',
      data: err.errors,
      timestamp: Date.now(),
    });
  }

  return res.status(500).json({
    code: 500,
    message: process.env.NODE_ENV === 'production' ? '服务器内部错误' : err.message,
    data: null,
    timestamp: Date.now(),
  });
}
