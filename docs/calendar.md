# Calendar

`Calendar` (`vue/components/Calendar.vue`) shows events in a month, week or day grid.

## Navigation

`CalendarNavigation` (`vue/components/CalendarNavigation.vue`) is the Today, previous / next and picker group. It follows the view:

| View | Previous / next | Picker |
| --- | --- | --- |
| month | Previous month / Next month | month (`<input type="month">`) |
| week | Previous week / Next week | week (`<input type="week">`, ISO weeks, Monday start); where the browser has no week picker (Firefox, desktop Safari), a date picker whose day's week is shown |
| day | Previous day / Next day | date |

The calendar's own header (`show-navigation`) uses it. To put it in a toolbar instead, set `:show-navigation="false"` and bind it to the same state as the calendar:

```vue
<CalendarNavigation
  :view-mode="viewMode"
  v-model:focus-date="focusDate"
  :current-month="month"
  :current-year="year"
  @month-change="(m, y) => { month = m; year = y }"
/>
<Calendar
  :events="events"
  :show-navigation="false"
  :current-month="month"
  :current-year="year"
  v-model:view-mode="viewMode"
  v-model:focus-date="focusDate"
  @month-change="(m, y) => { month = m; year = y }"
/>
```

In month view it emits `month-change`; in week and day view `update:focusDate`. Both emit `navigate` with `{ mode, date }`. `show-today` and `show-picker` hide those parts. Previous / next are `‹` / `›` buttons; their names ("Previous week", "Next day" …) are the tooltip and accessible label.

`Calendar` also exposes `previous()`, `next()` and `goToToday()`, which follow the view the same way.

## Events per day cell

A day cell shows a limited number of events, then a `+N more` line. By default the month and week views show 3 and the day view shows every event.

Set `maxEventsPerDay` to change this:

| Value | Effect |
| --- | --- |
| left out | month 3, week 3, day no limit |
| a number, e.g. `5` | that limit in every view |
| `null` | no limit in any view |
| an object, e.g. `{ week: null }` | per view; views left out keep their default |

```vue
<!-- Every event in week view; month view still shows 3. -->
<Calendar :events="events" :max-events-per-day="{ week: null }" />
```

A cell with more events than fit scrolls. The helpers live in `vue/composables/calendarEventLimit.js`.
