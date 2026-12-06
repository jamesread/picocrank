import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import CalendarNavigation from './CalendarNavigation.vue'

const buttons = w => w.findAll('button')

describe('CalendarNavigation', () => {
	it('steps by month in month view', async () => {
		const w = mount(CalendarNavigation, { props: { viewMode: 'month', currentMonth: 11, currentYear: 2026 } })
		expect(w.find('input').attributes('type')).toBe('month')
		expect(w.find('input').element.value).toBe('2026-12')
		await buttons(w)[2].trigger('click')
		expect(w.emitted('month-change')[0]).toEqual([0, 2027])
		expect(w.emitted('update:focusDate')).toBeUndefined()
	})

	it('steps by week in week view, with a week picker', async () => {
		const w = mount(CalendarNavigation, { props: { viewMode: 'week', focusDate: new Date(2026, 8, 10) } })
		expect(w.find('input').attributes('type')).toBe('week')
		expect(w.find('input').element.value).toBe('2026-W37')
		expect(buttons(w)[1].attributes('aria-label')).toBe('Previous week')
		await buttons(w)[1].trigger('click')
		expect(w.emitted('update:focusDate')[0][0]).toEqual(new Date(2026, 7, 31))
	})

	it('jumps to the picked week in week view', async () => {
		const w = mount(CalendarNavigation, { props: { viewMode: 'week', focusDate: new Date(2026, 8, 10) } })
		const input = w.find('input')
		input.element.value = '2026-W40'
		await input.trigger('change')
		expect(w.emitted('update:focusDate')[0][0]).toEqual(new Date(2026, 8, 28))
	})

	it('jumps to the picked day in day view', async () => {
		const w = mount(CalendarNavigation, { props: { viewMode: 'day', focusDate: new Date(2026, 8, 10) } })
		const input = w.find('input')
		input.element.value = '2026-10-02'
		await input.trigger('change')
		expect(w.emitted('update:focusDate')[0][0]).toEqual(new Date(2026, 9, 2))
		expect(buttons(w)[2].attributes('aria-label')).toBe('Next day')
	})
})
