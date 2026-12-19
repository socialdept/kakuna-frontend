// Ported from @atproto/oauth-provider-ui 0.11.3 (src/lib/handle.ts), with English strings in place of Lingui messages.
/**
 * Spec limit is 63, but in practice, we've limited it to 18 in our implementations.
 *
 * @see {@link https://atproto.com/specs/handle | ATProto Handle Spec}
 */
export const MAX_LENGTH = 18

/**
 * Spec limit is 1, but in practice, we've targeted at least 3 characters in handles.
 *
 * @see {@link https://atproto.com/specs/handle | ATProto Handle Spec}
 */
export const MIN_LENGTH = 3

/**
 * @see {@link https://atproto.com/specs/handle | ATProto Handle Spec}
 */
export const MAX_FULL_LENGTH = 253

export type ValidDomain = `.${string}`
export const isValidDomain = (domain: string): domain is ValidDomain =>
  // Ignore domains that are so long that they would make the handle smaller
  // than MIN_LENGTH characters
  MIN_LENGTH + domain.length <= MAX_FULL_LENGTH &&
  // Basic validation here
  domain.startsWith('.') &&
  !domain.endsWith('.')

/**
 * Splits a full handle into the segment typed and the domain chosen from `domains`. The longest domain the handle ends
 * with wins, so `alice.example.com` matches `.example.com` before `.com`. A handle on none of them keeps its first
 * label as the segment, on the first domain.
 */
export function splitHandle(
  handle: string,
  domains: readonly ValidDomain[],
): { segment: string; domain: ValidDomain | null } {
  const value = handle.trim().toLowerCase().replace(/^@/, '')
  const domain = domains
    .filter((d) => value.length > d.length && value.endsWith(d))
    .sort((a, b) => b.length - a.length)[0]
  if (domain) return { segment: value.slice(0, -domain.length), domain }
  return { segment: value.split('.')[0], domain: domains[0] ?? null }
}

/** The sign-up values a link may fill in ahead of time: `?handle=`, `?email=` and `?inviteCode=`. */
export function readSignUpPrefill(search: string): { handle?: string; email?: string; inviteCode?: string } {
  const params = new URLSearchParams(search)
  const get = (...names: string[]) => names.map((n) => params.get(n)?.trim()).find((v) => v) || undefined
  return { handle: get('handle'), email: get('email'), inviteCode: get('inviteCode', 'invite_code') }
}
