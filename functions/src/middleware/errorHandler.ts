import { Request, Response, NextFunction } from 'express'
import { ApiError } from '../errors'
import { logger } from '../util/logger'

export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ApiError) {
    logger.error(`API error: ${err.message}`, { status: err.status, code: err.code, details: err.details })
    res.status(err.status).json({ error: err.code || 'ERROR', message: err.message, details: err.details })
    return
  }
  logger.error('Unhandled error', err)
  res.status(500).json({ error: 'INTERNAL', message: 'Unexpected server error' })
}

