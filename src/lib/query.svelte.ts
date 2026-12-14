import { isAbortReason } from './util'

// A small stand-in for the react-query the reference's data/*.ts use: one fetch at a time, the last data kept while
// a refresh runs, and a refetch when the window regains focus once the data is older than `staleTime`.
export class Query<T> {
	data = $state<T | undefined>(undefined)
	error = $state<Error | undefined>(undefined)
	loading = $state(false)
	#controller: AbortController | null = null
	#fetchedAt = 0
	#onFocus = () => {
		if (document.visibilityState === 'visible' && Date.now() - this.#fetchedAt >= this.staleTime) void this.refresh()
	}

	constructor(
		private readonly fn: (signal: AbortSignal) => Promise<T>,
		private readonly staleTime = 0,
	) {
		window.addEventListener('focus', this.#onFocus)
		document.addEventListener('visibilitychange', this.#onFocus)
		void this.refresh()
	}

	refresh = async () => {
		this.#controller?.abort()
		const controller = new AbortController()
		this.#controller = controller
		this.loading = true
		try {
			const data = await this.fn(controller.signal)
			if (controller !== this.#controller) return
			this.data = data
			this.error = undefined
			this.#fetchedAt = Date.now()
		} catch (err) {
			if (controller !== this.#controller || isAbortReason(controller.signal, err)) return
			this.error = err instanceof Error ? err : new Error(String(err))
		} finally {
			if (controller === this.#controller) this.loading = false
		}
	}

	destroy = () => {
		this.#controller?.abort()
		window.removeEventListener('focus', this.#onFocus)
		document.removeEventListener('visibilitychange', this.#onFocus)
	}
}
