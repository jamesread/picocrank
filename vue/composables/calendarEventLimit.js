/** Default events shown per day cell before "+N more": month and week cap at 3, day shows all. */
export const DEFAULT_MAX_EVENTS_PER_DAY = Object.freeze({ month: 3, week: 3, day: null })

/**
 * The most events a day cell shows in `viewMode`, or null for no limit.
 * `setting` is a number or null (every view), or an object keyed by view mode
 * (`{ month, week, day }`); a view the object leaves out keeps its default.
 */
export function eventLimitForView(setting, viewMode) {
	const fallback = DEFAULT_MAX_EVENTS_PER_DAY[viewMode] ?? null
	let value = setting
	if (setting !== null && typeof setting === 'object') {
		value = viewMode in setting ? setting[viewMode] : fallback
	} else if (setting === undefined) {
		value = fallback
	}
	if (value === null || value === undefined) return null
	const n = Math.floor(Number(value))
	return Number.isFinite(n) && n >= 0 ? n : null
}

/** The events to draw in a cell, and how many are hidden behind "+N more". */
export function limitDayEvents(events, limit) {
	if (limit === null || events.length <= limit) {
		return { visible: events, hiddenCount: 0 }
	}
	return { visible: events.slice(0, limit), hiddenCount: events.length - limit }
}
