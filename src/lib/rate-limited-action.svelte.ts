import { AsyncAction } from './async-action.svelte'

// The reference's useRateLimitedAction: a cooldown starts after each successful run.
export class RateLimitedAction {
	remaining = $state(0)
	readonly total: number
	#runner: AsyncAction
	#timer: ReturnType<typeof setInterval> | undefined

	constructor(action: () => void | PromiseLike<void>, { cooldown = 30, startWithCooldown = false } = {}) {
		this.total = cooldown
		this.#runner = new AsyncAction(async () => {
			await action()
			this.#start(cooldown)
		})
		if (startWithCooldown) this.#start(cooldown)
	}

	get isPending() {
		return this.#runner.loading
	}
	get isRateLimited() {
		return this.remaining > 0
	}
	get error() {
		return this.#runner.error
	}

	trigger = async () => {
		if (this.isPending || this.isRateLimited) throw new Error('Action is already running or rate limited')
		return this.#runner.run()
	}

	clear = () => {
		this.#stop()
		this.remaining = 0
		this.#runner.reset()
	}

	#start(seconds: number) {
		this.#stop()
		const end = Date.now() + seconds * 1000
		this.remaining = seconds
		this.#timer = setInterval(() => {
			this.remaining = Math.max(0, (end - Date.now()) / 1000)
			if (this.remaining === 0) this.#stop()
		}, 250)
	}

	#stop() {
		if (this.#timer) clearInterval(this.#timer)
		this.#timer = undefined
	}

	destroy = () => this.#stop()
}
