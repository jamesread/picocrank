/** Navigation helpers for Calendar views: what prev/next/picker mean in month, week and day view. */

const UNIT = { month: 'month', week: 'week', day: 'day' }

function startOfDay(d) {
	const x = new Date(d)
	x.setHours(0, 0, 0, 0)
	return x
}

/** Monday of the week containing `date`. */
export function weekStartOf(date) {
	const d = startOfDay(date)
	d.setDate(d.getDate() - ((d.getDay() + 6) % 7))
	return d
}

function pad(n) {
	return String(n).padStart(2, '0')
}

function toDate(value) {
	if (value == null) return null
	const d = value instanceof Date ? new Date(value) : new Date(value)
	return Number.isNaN(d.getTime()) ? null : d
}

export function navUnit(viewMode) {
	return UNIT[viewMode] ?? 'month'
}

/**
 * The date a view is anchored on: the 1st of the month in month view, the Monday in week view,
 * the day in day view. Month view uses currentMonth/currentYear, the others focusDate (today if unset).
 */
export function calendarAnchor({ viewMode, focusDate, currentMonth, currentYear }, today = new Date()) {
	const unit = navUnit(viewMode)
	if (unit === 'month') {
		if (currentMonth != null && currentYear != null) return new Date(currentYear, currentMonth, 1)
		return new Date(today.getFullYear(), today.getMonth(), 1)
	}
	const focus = startOfDay(toDate(focusDate) ?? today)
	return unit === 'week' ? weekStartOf(focus) : focus
}

/** The anchor `step` months, weeks or days away. */
export function shiftAnchor(viewMode, anchor, step) {
	const unit = navUnit(viewMode)
	if (unit === 'month') return new Date(anchor.getFullYear(), anchor.getMonth() + step, 1)
	const d = startOfDay(anchor)
	d.setDate(d.getDate() + step * (unit === 'week' ? 7 : 1))
	return d
}

/** The anchor holding `date` in this view (used for Today). */
export function anchorForDate(viewMode, date) {
	const unit = navUnit(viewMode)
	if (unit === 'month') return new Date(date.getFullYear(), date.getMonth(), 1)
	return unit === 'week' ? weekStartOf(date) : startOfDay(date)
}

/** Whether this browser has a native `<input type="week">` (Firefox and desktop Safari do not). */
export function supportsWeekInput() {
	if (typeof document === 'undefined') return false
	const input = document.createElement('input')
	input.setAttribute('type', 'week')
	return input.type === 'week'
}

/** ISO-8601 week value (`2026-W37`) of the week containing `date`; weeks start on Monday. */
export function isoWeekValue(date) {
	// The ISO week-year is the year of the week's Thursday.
	const thursday = weekStartOf(date)
	thursday.setDate(thursday.getDate() + 3)
	const year = thursday.getFullYear()
	const firstThursday = weekStartOf(new Date(year, 0, 4))
	firstThursday.setDate(firstThursday.getDate() + 3)
	const week = 1 + Math.round((thursday - firstThursday) / (7 * 24 * 60 * 60 * 1000))
	return `${year}-W${pad(week)}`
}

/** Monday of an ISO week value (`2026-W37`), or null. */
export function parseIsoWeek(value) {
	const m = /^(\d{4})-W(\d{2})$/.exec(String(value ?? ''))
	if (!m) return null
	const week = Number(m[2])
	if (week < 1 || week > 53) return null
	const monday = weekStartOf(new Date(Number(m[1]), 0, 4))
	monday.setDate(monday.getDate() + (week - 1) * 7)
	return monday
}

/**
 * Native input type for the picker: month in month view; week in week view where the browser
 * has a week picker (`weekInput`), else date; date in day view.
 */
export function pickerType(viewMode, { weekInput = false } = {}) {
	const unit = navUnit(viewMode)
	if (unit === 'month') return 'month'
	return unit === 'week' && weekInput ? 'week' : 'date'
}

export function pickerValue(viewMode, anchor, options) {
	const type = pickerType(viewMode, options)
	if (type === 'week') return isoWeekValue(anchor)
	const ym = `${anchor.getFullYear()}-${pad(anchor.getMonth() + 1)}`
	return type === 'month' ? ym : `${ym}-${pad(anchor.getDate())}`
}

/** The anchor picked in the native input (a date in week view snaps to its Monday), or null. */
export function parsePickerValue(viewMode, value) {
	const week = parseIsoWeek(value)
	if (week) return anchorForDate(viewMode, week)
	const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(String(value ?? ''))
	if (!m) return null
	const date = new Date(Number(m[1]), Number(m[2]) - 1, m[3] ? Number(m[3]) : 1)
	if (Number.isNaN(date.getTime())) return null
	return anchorForDate(viewMode, date)
}

export function navLabels(viewMode) {
	const unit = navUnit(viewMode)
	return {
		previous: `Previous ${unit}`,
		next: `Next ${unit}`,
		picker: `Go to ${unit}`,
	}
}
