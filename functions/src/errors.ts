export class ApiError extends Error {
  status: number
  code?: string
  details?: unknown

  constructor(status: number, message: string, code?: string, details?: unknown) {
    super(message)
    this.status = status
    this.code = code
    this.details = details
  }
}

export function badRequest(message: string, details?: unknown) {
  return new ApiError(400, message, 'BAD_REQUEST', details)
}

export function internalError(message: string, details?: unknown) {
  return new ApiError(500, message, 'INTERNAL', details)
}

