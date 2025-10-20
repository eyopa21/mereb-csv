import * as admin from 'firebase-admin'
type Bucket = ReturnType<admin.storage.Storage['bucket']>
import { v4 as uuidv4 } from 'uuid'
import { isEmulator, storageEmulatorHost } from '../util/env'

export async function uploadLocalFile(bucket: Bucket, localPath: string, destination: string, contentType = 'text/csv') {
  await bucket.upload(localPath, { destination, metadata: { contentType } })
}

export async function uploadBuffer(bucket: Bucket, buffer: Buffer, destination: string, contentType = 'text/csv') {
  const file = bucket.file(destination)
  await file.save(buffer, { contentType })
}

export async function uploadResultAndGetUrl(
  bucket: Bucket,
  localPath: string,
  destination: string,
  expiresAtMs: number
) {
  const downloadToken = uuidv4()
  const [file] = await bucket.upload(localPath, {
    destination,
    metadata: { contentType: 'text/csv', metadata: { firebaseStorageDownloadTokens: downloadToken } },
  })

  if (!isEmulator()) {
    try {
      const [signedUrl] = await file.getSignedUrl({ action: 'read', expires: expiresAtMs })
      return signedUrl
    } catch {
      // fall through to token URL
    }
  }
  const encoded = encodeURIComponent(destination)
  const host = storageEmulatorHost() || 'firebasestorage.googleapis.com'
  const protocol = storageEmulatorHost() ? 'http' : 'https'
  return `${protocol}://${host}/v0/b/${bucket.name}/o/${encoded}?alt=media&token=${downloadToken}`
}
