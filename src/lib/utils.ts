import { type ClassValue, clsx } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

// The reference's own merge config. Every token app.css adds (--text-*, --container-*) is listed, since an unknown
// text-* class is taken for a text color and drops the color beside it, and an unknown max-w-* is kept beside the width
// that should replace it.
const twMerge = extendTailwindMerge({ extend: { theme: { text: ['action'], container: ['auth-card'] } } })

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs))
}

export type WithElementRef<T, U extends HTMLElement = HTMLElement> = T & { ref?: U | null }
