import { isAbortReason } from './util'

// The reference's useAsyncAction: runs one action at a time, aborts the one before it and on reset, and keeps the
// last error until a later run succeeds.
export class AsyncAction<Args extends unknown[] = []> {
	loading = $state(false)
	error = $state<Error | undefined>(undefined)
	#controller: AbortController | null = null

	constructor(
		private readonly fn: (signal: AbortSignal, ...args: Args) => void | PromiseLike<void>,
		private readonly onLoadingChange?: (loading: boolean) => void,
	) {}

	#setLoading(value: boolean) {
		this.loading = value
		this.onLoadingChange?.(value)
	}

	reset = () => {
		this.#controller?.abort()
		this.#controller = null
		this.error = undefined
		this.#setLoading(false)
	}

	run = async (...args: Args): Promise<void> => {
		this.#controller?.abort()
		this.#setLoading(true)
		const controller = new AbortController()
		const { signal } = controller
		this.#controller = controller
		try {
			await this.fn(signal, ...args)
			if (controller === this.#controller) this.error = undefined
		} catch (err) {
			if (controller === this.#controller) {
				this.error = err instanceof Error ? err : new Error(String(err))
			} else if (!isAbortReason(signal, err)) {
				console.warn('Async action error after abort', err)
			}
		} finally {
			if (controller === this.#controller) {
				this.#controller = null
				this.#setLoading(false)
			}
			controller.abort()
		}
	}
}
