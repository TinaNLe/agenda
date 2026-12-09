const monthTitle = document.querySelector(".month-title");
const monthGrid = document.querySelector(".month-grid");
const calendarCells = new Map();
const calendarToday = new Date();

/* Convert a Date into a YYYY-MM-DD key for calendar lookups. */
function toDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

monthTitle.textContent = calendarToday.toLocaleDateString(undefined, {
    month: "long",
    year: "numeric"
});

const daysInMonth = new Date(
    calendarToday.getFullYear(),
    calendarToday.getMonth() + 1,
    0
).getDate();
const firstWeekdayOfMonth = new Date(
    calendarToday.getFullYear(),
    calendarToday.getMonth(),
    1
).getDay();

for (let i = 0; i < firstWeekdayOfMonth; i++) {
    const emptyCell = document.createElement("div");
    emptyCell.className = "month-cell empty";
    monthGrid.appendChild(emptyCell);
}

for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(
        calendarToday.getFullYear(),
        calendarToday.getMonth(),
        day
    );
    const cell = document.createElement("div");
    cell.className = "month-cell";
    cell.dataset.date = toDateKey(date);

    const dayNumber = document.createElement("span");
    dayNumber.className = "month-day-number";
    dayNumber.textContent = day;
    cell.appendChild(dayNumber);

    if (day === calendarToday.getDate()) {
        cell.classList.add("today");
    }

    cell.addEventListener("pointerenter", function () {
        cell.classList.add("cursor-highlight");
    });
    cell.addEventListener("pointerleave", function () {
        cell.classList.remove("cursor-highlight");
    });

    calendarCells.set(cell.dataset.date, cell);
    monthGrid.appendChild(cell);
}

/* Add an event label to the matching calendar date. */
function addCalendarEvent(date, title) {
    const cell = calendarCells.get(date);
    if (!cell) return;

    const eventLabel = document.createElement("span");
    eventLabel.className = "calendar-event";
    eventLabel.textContent = title;
    cell.appendChild(eventLabel);
    cell.classList.add("has-events");
    return eventLabel;
}

/* Remove an event label and clear its cell's event state. */
function removeCalendarEvent(eventLabel) {
    if (!eventLabel || !eventLabel.parentElement) return;

    const cell = eventLabel.parentElement;
    eventLabel.remove();
    if (!cell.querySelector(".calendar-event")) {
        cell.classList.remove("has-events");
    }
}
