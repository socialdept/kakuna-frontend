// Ported from @atproto/oauth-provider-ui 0.11.3 (src/lib/api-error-parser.ts), with translated strings in place of Lingui message descriptors.
import { OAuthErrorResponse, isOAuthErrorPayload } from '$lib/api'
import type { ParsedError } from './error-parser'
import { JsonErrorResponse } from './json-client'
import { toJsonSafe } from './util'

export function apiErrorParser(error: unknown): ParsedError | void {
  if (error instanceof OAuthErrorResponse) {
    return {
      name: error.name,
      code: error.payload.error,
      message: error.payload.error_description,
      payload: toJsonSafe(error.payload),
      description: error.msg,
    }
  }

  // Errors identified by their status rather than by an OAuth payload (e.g.
  // RateLimitExceededError), which may not even come from the server itself
  if (error instanceof JsonErrorResponse) {
    return {
      name: error.name,
      code: isOAuthErrorPayload(error.payload)
        ? error.payload.error
        : undefined,
      message: error.message,
      payload: toJsonSafe(error.payload),
      description: error.msg,
    }
  }
}

export function apiErrorMessage(error: unknown): string | undefined {
  if (error instanceof JsonErrorResponse) {
    return error.msg
  }
}
