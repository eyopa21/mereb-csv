import * as functions from 'firebase-functions'
import * as admin from 'firebase-admin'
import express from 'express'
import multer from 'multer'
import { cors } from './middleware/cors'
import { errorHandler } from './middleware/errorHandler'
import { handleMultipartUpload, handleRawUpload } from './controllers/uploadController'

admin.initializeApp()

const app = express()
app.use(cors)

const uploadMemory = multer({ storage: multer.memoryStorage(), limits: { files: 1, fileSize: 50 * 1024 * 1024 } })

app.post('/', async (req, res, next) => {
  const contentType = String(req.headers['content-type'] || '')
  if (contentType.includes('multipart/form-data')) {
    return (uploadMemory.single('file'))(req, res, (err) => {
      if (err) return next(err)
      return handleMultipartUpload(req as any, res, next)
    })
  }
  return handleRawUpload(req, res, next)
})

app.use(errorHandler)

export const upload = functions.https.onRequest(app)
