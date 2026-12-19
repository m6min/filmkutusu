import type { NextFunction, Request, Response } from 'express'
import type { ApiErrorCode, ApiErrorResponse } from '../types.js'

export class HttpError extends Error {
  public readonly statusCode: number
  public readonly code: ApiErrorCode
  public readonly details?: Record<string, string>

  constructor(
    statusCode: number,
    code: ApiErrorCode,
    message: string,
    details?: Record<string, string>
  ) {
    super(message)
    this.name = 'HttpError'
    this.statusCode = statusCode
    this.code = code
    this.details = details
  }
}

export function notFoundHandler(req: Request, res: Response): void {
  const payload: ApiErrorResponse = {
    ok: false,
    error: {
      code: 'NOT_FOUND',
      statusCode: 404,
      message: `İstenen uç nokta bulunamadı: ${req.method} ${req.path}`,
    },
  }
  res.status(404).json(payload)
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof HttpError) {
    const payload: ApiErrorResponse = {
      ok: false,
      error: {
        code: err.code,
        statusCode: err.statusCode,
        message: err.message,
        ...(err.details ? { details: err.details } : {}),
      },
    }
    res.status(err.statusCode).json(payload)
    return
  }

  console.error('Beklenmeyen API hatası:', err)
  const payload: ApiErrorResponse = {
    ok: false,
    error: {
      code: 'INTERNAL_ERROR',
      statusCode: 500,
      message: 'Sunucu tarafında beklenmeyen bir hata oluştu.',
    },
  }
  res.status(500).json(payload)
}
