// The reference's useBrowserName, which uses ua-parser-js: "OS • Browser" on a computer, the OS alone on a phone.
// This reads the common operating systems and browsers from the user agent without that dependency.
const OS: [RegExp, string][] = [
	[/iPhone|iPod/, 'iOS'],
	[/iPad/, 'iOS'],
	[/Android/, 'Android'],
	[/CrOS/, 'Chrome OS'],
	[/Windows/, 'Windows'],
	[/Mac OS X|Macintosh/, 'macOS'],
	[/Linux/, 'Linux'],
]

const BROWSERS: [RegExp, string][] = [
	[/Edg(?:e|A|iOS)?\//, 'Edge'],
	[/OPR\/|Opera/, 'Opera'],
	[/SamsungBrowser\//, 'Samsung Internet'],
	[/Firefox\/|FxiOS\//, 'Firefox'],
	[/CriOS\//, 'Mobile Chrome'],
	[/HeadlessChrome\//, 'Chrome Headless'],
	[/Chrome\//, 'Chrome'],
	[/Mobile.*Safari\//, 'Mobile Safari'],
	[/Safari\//, 'Safari'],
]

export function browserName(userAgent?: string | null): string | undefined {
	if (!userAgent) return undefined
	const os = OS.find(([re]) => re.test(userAgent))?.[1]
	const browser = BROWSERS.find(([re]) => re.test(userAgent))?.[1]
	const mobile = /iPhone|iPod|Android.*Mobile|Mobile.*Firefox/.test(userAgent)
	return (mobile ? [os] : [os, browser]).filter(Boolean).join(' • ')
}
