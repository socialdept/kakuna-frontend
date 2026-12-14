// Ported from @atproto/oauth-provider-ui 0.11.3 (src/lib/error-parser.ts), with translated strings in place of Lingui message descriptors.
import { toJsonSafe } from './util'

export type ParsedError = {
  name?: string
  code?: string
  message?: string
  payload?: string
  stack?: string

  /**
   * A user-friendly description of the error, suitable for display in the UI.
   */
  description?: string
}

export type ErrorParser = (error: unknown) => ParsedError | void

export function parseError(error: unknown): ParsedError {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      stack: error.stack,
    }
  }

  if (typeof error === 'string') {
    return {
      message: error,
    }
  }

  return {
    payload: toJsonSafe(error),
  }
}
