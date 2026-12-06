import { describe, expect, it } from 'vitest'
import {
	anchorForDate,
	calendarAnchor,
	isoWeekValue,
	navLabels,
	parseIsoWeek,
	parsePickerValue,
	pickerType,
	pickerValue,
	shiftAnchor,
	weekStartOf,
} from './calendarNavigation.js'

const key = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`

describe('calendarAnchor', () => {
	it('uses the controlled month in month view', () => {
		expect(key(calendarAnchor({ viewMode: 'month', currentMonth: 1, currentYear: 2026 }))).toBe('2026-2-1')
	})

	it('snaps the focus date to Monday in week view', () => {
		// Thursday 10 Sep 2026 → Monday 7 Sep
		expect(key(calendarAnchor({ viewMode: 'week', focusDate: new Date(2026, 8, 10) }))).toBe('2026-9-7')
	})

	it('uses the focus day in day view, today when unset', () => {
		expect(key(calendarAnchor({ viewMode: 'day', focusDate: '2026-09-13T15:00:00' }))).toBe('2026-9-13')
		expect(key(calendarAnchor({ viewMode: 'day' }, new Date(2026, 0, 5)))).toBe('2026-1-5')
	})
})

describe('shiftAnchor', () => {
	it('steps by month, week or day', () => {
		expect(key(shiftAnchor('month', new Date(2026, 11, 1), 1))).toBe('2027-1-1')
		expect(key(shiftAnchor('week', new Date(2026, 8, 28), 1))).toBe('2026-10-5')
		expect(key(shiftAnchor('day', new Date(2026, 2, 1), -1))).toBe('2026-2-28')
	})
})

describe('picker', () => {
	it('is month in month view, week in week view where supported, date otherwise', () => {
		expect(pickerType('month')).toBe('month')
		expect(pickerType('week')).toBe('date')
		expect(pickerType('week', { weekInput: true })).toBe('week')
		expect(pickerType('day', { weekInput: true })).toBe('date')
		expect(pickerValue('week', new Date(2026, 8, 7), { weekInput: true })).toBe('2026-W37')
		expect(pickerValue('month', new Date(2026, 8, 1))).toBe('2026-09')
		expect(pickerValue('day', new Date(2026, 8, 3))).toBe('2026-09-03')
	})

	it('parses the picked value into the view anchor', () => {
		expect(key(parsePickerValue('month', '2026-09'))).toBe('2026-9-1')
		expect(key(parsePickerValue('week', '2026-09-10'))).toBe('2026-9-7')
		expect(key(parsePickerValue('day', '2026-09-10'))).toBe('2026-9-10')
		expect(parsePickerValue('day', '')).toBeNull()
		expect(key(parsePickerValue('week', '2026-W37'))).toBe('2026-9-7')
	})
})

describe('ISO weeks', () => {
	it('numbers weeks Monday to Sunday, week 1 holding the first Thursday', () => {
		expect(isoWeekValue(new Date(2026, 8, 10))).toBe('2026-W37')
		// Thu 1 Jan 2026 is in week 1, which starts Mon 29 Dec 2025.
		expect(isoWeekValue(new Date(2025, 11, 29))).toBe('2026-W01')
		// Fri 1 Jan 2027 belongs to the last week of 2026 (W53).
		expect(isoWeekValue(new Date(2027, 0, 1))).toBe('2026-W53')
		expect(isoWeekValue(new Date(2027, 0, 4))).toBe('2027-W01')
	})

	it('parses a week value to its Monday', () => {
		expect(key(parseIsoWeek('2026-W37'))).toBe('2026-9-7')
		expect(key(parseIsoWeek('2026-W01'))).toBe('2025-12-29')
		expect(key(parseIsoWeek('2026-W53'))).toBe('2026-12-28')
		expect(parseIsoWeek('2026-W54')).toBeNull()
		expect(parseIsoWeek('2026-09')).toBeNull()
	})

	it('round-trips every week of a few years', () => {
		for (let d = new Date(2024, 0, 1); d < new Date(2029, 0, 1); d.setDate(d.getDate() + 7)) {
			expect(key(parseIsoWeek(isoWeekValue(d)))).toBe(key(weekStartOf(d)))
		}
	})
})

describe('labels and today', () => {
	it('names the unit', () => {
		expect(navLabels('week')).toMatchObject({ previous: 'Previous week', next: 'Next week' })
		expect(navLabels('day').next).toBe('Next day')
	})

	it('anchors today per view', () => {
		const today = new Date(2026, 8, 10)
		expect(key(anchorForDate('month', today))).toBe('2026-9-1')
		expect(key(anchorForDate('week', today))).toBe(key(weekStartOf(today)))
	})
})
