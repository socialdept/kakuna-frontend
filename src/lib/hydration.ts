import type {
	Account,
	CustomizationData,
	Session,
} from '@atproto/oauth-provider-api'

// What the PDS writes on window before a page's script runs (kakunaWritePage), named as the reference's
// hydration-data.d.ts names it.

export type KakunaFeatures = {
	factors: Array<'emailOtp' | 'totp' | 'yubikey'>
	yubicoCloud: boolean
	inviteRequired: boolean
}

export type Hydration = {
	__customizationData: CustomizationData
	__kakunaFeatures?: KakunaFeatures
	__deviceSessions?: Session[]
	__sessions?: Session[]
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	__authorizeData?: any
	__errorStatus?: number
	__errorData?: unknown
	__continueUrl?: string
}

export const hydration = window as unknown as Hydration

export type { Account, CustomizationData, Session }
