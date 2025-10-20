import { Request, Response, NextFunction } from 'express'
import * as admin from 'firebase-admin'
import * as fs from 'fs'
import * as os from 'os'
import * as path from 'path'
import { v4 as uuidv4 } from 'uuid'
import { aggregateCsvFile, writeAggregatesToCsv } from '../aggregator'
import { badRequest, internalError } from '../errors'
import { uploadLocalFile, uploadResultAndGetUrl } from '../services/storage'
import { writeBufferToTemp, safeUnlink } from '../services/temp'

async function processCsvAndRespond(bufferOrPath: { buffer?: Buffer, path?: string }, res: Response) {
  const bucket = admin.storage().bucket()
  const jobId = uuidv4()

  const tmpUploadPath = bufferOrPath.buffer
    ? await writeBufferToTemp(bufferOrPath.buffer, '.csv')
    : (bufferOrPath.path as string)

  const tmpResultPath = path.join(os.tmpdir(), `result-${jobId}.csv`)
  try {
    const uploadsPath = `uploads/${jobId}.csv`
    if (bufferOrPath.buffer) {
      await uploadLocalFile(bucket, tmpUploadPath, uploadsPath)
    } else {
      await uploadLocalFile(bucket, tmpUploadPath, uploadsPath)
    }

    const aggregates = await aggregateCsvFile(tmpUploadPath)
    await writeAggregatesToCsv(aggregates, tmpResultPath)

    const resultsPath = `results/${jobId}.csv`
    const expiresAt = Date.now() + 1000 * 60 * 60
    const downloadUrl = await uploadResultAndGetUrl(bucket, tmpResultPath, resultsPath, expiresAt)

    safeUnlink(tmpResultPath)
    if (bufferOrPath.buffer) safeUnlink(tmpUploadPath)

    res.status(200).json({ jobId, originalFile: uploadsPath, resultFile: resultsPath, downloadUrl, expiresAt })
  } catch (err: any) {
    safeUnlink(tmpResultPath)
    if (bufferOrPath.buffer) safeUnlink(tmpUploadPath)
    throw internalError('Processing failed', err?.message || err)
  }
}

export async function handleRawUpload(req: Request, res: Response, next: NextFunction) {
  try {
    const raw = (req as any).rawBody as Buffer | undefined
    if (!raw || raw.length === 0) {
      throw badRequest('Expected raw CSV body in request')
    }
    await processCsvAndRespond({ buffer: raw }, res)
  } catch (err) {
    next(err)
  }
}

export async function handleMultipartUpload(req: Request & { file?: { buffer: Buffer, originalname?: string } }, res: Response, next: NextFunction) {
  try {
    if (!req.file) {
      throw badRequest('file is required in multipart upload')
    }
    await processCsvAndRespond({ buffer: req.file.buffer }, res)
  } catch (err) {
    next(err)
  }
}

