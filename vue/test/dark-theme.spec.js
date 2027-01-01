import fs from 'node:fs'
import { describe, expect, it } from 'vitest'

const readTokens = (path) => new Map(
	[...fs.readFileSync(path, 'utf8').matchAll(/^\s*(--[a-z0-9-]+)\s*:\s*([^;]+);/gm)].map((m) => [m[1], m[2].trim()]),
)

const NAMED = {
	lightgreen: '#90ee90', salmon: '#fa8072', lightsalmon: '#ffa07a', lightblue: '#add8e6', wheat: '#f5deb3',
}

const darkTokens = readTokens('styles/dark-theme.css')
const tokens = new Map([...readTokens('node_modules/femtocrank/style.css'), ...darkTokens])

function toRgb(value) {
	const ref = value.match(/^var\((--[a-z0-9-]+)\)$/)
	if (ref) return toRgb(tokens.get(ref[1]))
	const mix = value.match(/^color-mix\(in srgb, (.+?) (\d+)%, (.+)\)$/)
	if (mix) {
		const [a, b, p] = [toRgb(mix[1]), toRgb(mix[3]), mix[2] / 100]
		return a.map((c, i) => c * p + b[i] * (1 - p))
	}
	const hex = (NAMED[value] ?? value).slice(1)
	const full = hex.length === 3 ? [...hex].map((c) => c + c).join('') : hex
	return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16))
}

function luminance(rgb) {
	const [r, g, b] = rgb.map((c) => (c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4))
	return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(fg, bg) {
	const [hi, lo] = [luminance(toRgb(tokens.get(fg))), luminance(toRgb(tokens.get(bg)))].sort((a, b) => b - a)
	return (hi + 0.05) / (lo + 0.05)
}

describe('dark theme contrast', () => {
	it.each([
		...['good', 'bad', 'warning', 'severe', 'note', 'info', 'old'].map((k) => ['--text-color', `--karma-${k}-tint`]),
		['--control-checked-fg', '--control-checked-bg'],
		['--control-checked-fg', '--control-checked-hover-bg'],
		['--disabled-text-color', '--disabled-background-color'],
		['--input-fg-color', '--input-bg-color'],
		['--input-placeholder-color', '--input-bg-color'],
	])('%s meets WCAG AA on %s', (fg, bg) => {
		expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5)
	})

	it('keeps placeholders distinguishable from typed text', () => {
		expect(contrast('--input-fg-color', '--input-placeholder-color')).toBeGreaterThanOrEqual(1.5)
	})

	it.each(['--control-checked-fg', '--input-placeholder-color'])('waffles, which has light surfaces in dark mode, overrides %s', (token) => {
		expect(readTokens('supplemental-themes/waffles/theme.css').has(token)).toBe(true)
	})
})
