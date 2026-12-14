// Ported from @atproto/oauth-provider-ui (MIT): contexts/notifications.tsx and lib/notification-message.ts.
import { getContext, setContext } from 'svelte'
import { apiErrorParser } from './api-error-parser'
import { parseError } from './error-parser'
import { t } from './i18n.svelte'

export type NotificationVariant = 'success' | 'warning' | 'error' | 'info'

export type NotificationOptions = {
	variant?: NotificationVariant
	title: string
	description?: string
	duration?: number
}

export type NotificationHandler = { close(): void }

export type Toast = { id: number; variant: NotificationVariant; title: string; description?: string }

/**
 * Maps a caught error onto a notification. A description from the error parsers takes precedence over the caller's,
 * because the parser's is the typed message for the error and the caller's only a fallback.
 */
export function errorToNotification(err: unknown, overrides?: Partial<NotificationOptions>) {
	const { description, message } = apiErrorParser(err) ?? parseError(err)
	return {
		variant: overrides?.variant ?? ('error' as const),
		title: overrides?.title ?? t('An error occurred'),
		description: description ?? overrides?.description ?? message,
	}
}

export class Notifications {
	toasts = $state<Toast[]>([])
	#next = 0

	constructor(private duration = 5000) {}

	notify = ({ variant = 'success', title, description, duration = this.duration }: NotificationOptions): NotificationHandler => {
		const id = this.#next++
		this.toasts = [...this.toasts, { id, variant, title, description }]
		const timer = setTimeout(() => this.close(id), duration)
		return {
			close: () => {
				clearTimeout(timer)
				this.close(id)
			},
		}
	}

	notifyError = (err: unknown, options?: Partial<NotificationOptions>): NotificationHandler =>
		this.notify({ ...options, ...errorToNotification(err, options) })

	close = (id: number) => {
		this.toasts = this.toasts.filter((t) => t.id !== id)
	}
}

const key = Symbol('notifications')

export function setNotifications(n: Notifications) {
	setContext(key, n)
	return n
}

export function getNotifications(): Notifications {
	return getContext<Notifications>(key)
}
