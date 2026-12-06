import { describe, expect, it } from 'vitest'
import { eventLimitForView, limitDayEvents } from './calendarEventLimit.js'

describe('eventLimitForView', () => {
	it('defaults to 3 in month and week, no limit in day', () => {
		expect(eventLimitForView(undefined, 'month')).toBe(3)
		expect(eventLimitForView(undefined, 'week')).toBe(3)
		expect(eventLimitForView(undefined, 'day')).toBeNull()
	})

	it('applies a number or null to every view', () => {
		expect(eventLimitForView(5, 'month')).toBe(5)
		expect(eventLimitForView(5, 'day')).toBe(5)
		expect(eventLimitForView(null, 'week')).toBeNull()
	})

	it('takes per-view values from an object, defaulting the rest', () => {
		const setting = { week: null }
		expect(eventLimitForView(setting, 'week')).toBeNull()
		expect(eventLimitForView(setting, 'month')).toBe(3)
		expect(eventLimitForView({ month: 2 }, 'month')).toBe(2)
	})

	it('treats invalid values as no limit', () => {
		expect(eventLimitForView(-1, 'month')).toBeNull()
		expect(eventLimitForView('abc', 'month')).toBeNull()
	})
})

describe('limitDayEvents', () => {
	const events = [1, 2, 3, 4, 5]

	it('cuts to the limit and counts the rest', () => {
		expect(limitDayEvents(events, 3)).toEqual({ visible: [1, 2, 3], hiddenCount: 2 })
	})

	it('shows everything with no limit or when under it', () => {
		expect(limitDayEvents(events, null)).toEqual({ visible: events, hiddenCount: 0 })
		expect(limitDayEvents(events, 10)).toEqual({ visible: events, hiddenCount: 0 })
	})
})
