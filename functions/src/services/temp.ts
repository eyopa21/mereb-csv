import * as fs from 'fs'
import * as os from 'os'
import * as path from 'path'

export function tempPath(prefix: string, suffix: string) {
  return path.join(os.tmpdir(), `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2)}${suffix}`)
}

export async function writeBufferToTemp(buffer: Buffer, suffix = '.csv') {
  const p = tempPath('upload', suffix)
  await fs.promises.writeFile(p, buffer)
  return p
}

export function safeUnlink(p?: string) {
  if (!p) return
  try { fs.unlinkSync(p) } catch (err) {
    console.warn(`errrr`, err)
  }
}

