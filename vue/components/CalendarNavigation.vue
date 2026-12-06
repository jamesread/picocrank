<script setup>
import { computed } from 'vue'
import {
	anchorForDate,
	calendarAnchor,
	navLabels,
	navUnit,
	parsePickerValue,
	pickerType,
	pickerValue,
	shiftAnchor,
	supportsWeekInput,
} from '../composables/calendarNavigation.js'

/**
 * Today, previous / next and a picker for a Calendar, following its view: months in month view,
 * weeks in week view, days in day view. Bind it to the same state as the Calendar:
 * `view-mode`, `v-model:focus-date`, `current-month` / `current-year` and `@month-change`.
 */
const props = defineProps({
	viewMode: {
		type: String,
		default: 'month',
		validator: (value) => ['month', 'week', 'day'].includes(value),
	},
	focusDate: {
		type: [Date, String, Number],
		default: null,
	},
	currentMonth: {
		type: Number,
		default: undefined,
	},
	currentYear: {
		type: Number,
		default: undefined,
	},
	showToday: {
		type: Boolean,
		default: true,
	},
	showPicker: {
		type: Boolean,
		default: true,
	},
})

/**
 * Month view emits `month-change` (month, year); week and day view emit `update:focusDate` (date).
 * Both emit `navigate` ({ mode, date }) with the new anchor.
 */
const emit = defineEmits(['update:focusDate', 'month-change', 'navigate'])

const unit = computed(() => navUnit(props.viewMode))
const labels = computed(() => navLabels(props.viewMode))
const anchor = computed(() => calendarAnchor(props))
// Week view uses the native week picker where there is one, else a date picker (its day's week is shown).
const pickerOptions = { weekInput: supportsWeekInput() }
const type = computed(() => pickerType(props.viewMode, pickerOptions))
const value = computed(() => pickerValue(props.viewMode, anchor.value, pickerOptions))

function go(date) {
	if (!date) return
	if (unit.value === 'month') {
		emit('month-change', date.getMonth(), date.getFullYear())
	} else {
		emit('update:focusDate', date)
	}
	emit('navigate', { mode: unit.value, date })
}

function step(n) {
	go(shiftAnchor(props.viewMode, anchor.value, n))
}

function goToToday() {
	go(anchorForDate(props.viewMode, new Date()))
}

function onPick(ev) {
	go(parsePickerValue(props.viewMode, ev.target.value))
}
</script>

<template>
	<div class="calendar-navigation" role="group" :aria-label="`Calendar ${unit} navigation`">
		<button v-if="showToday" type="button" class="button neutral" @click="goToToday">Today</button>
		<button
			type="button"
			class="button neutral"
			:title="labels.previous"
			:aria-label="labels.previous"
			@click="step(-1)"
		>
			‹
		</button>
		<input
			v-if="showPicker"
			:key="type"
			:type="type"
			:value="value"
			:title="labels.picker"
			:aria-label="labels.picker"
			class="calendar-navigation-picker"
			@change="onPick"
		/>
		<button
			type="button"
			class="button neutral"
			:title="labels.next"
			:aria-label="labels.next"
			@click="step(1)"
		>
			›
		</button>
	</div>
</template>

<style scoped>
.calendar-navigation {
	display: flex;
	align-items: center;
	gap: 0.5rem;
	flex-wrap: wrap;
}

/* Femtocrank styles the input; match the buttons beside it in height. */
.calendar-navigation-picker {
	width: auto;
	margin: 0;
	padding: .4em .6em;
}
</style>
