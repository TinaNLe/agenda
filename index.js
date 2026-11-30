function parseLocalDate(value) {
    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, month - 1, day);
}

// Same "YYYY-MM-DD" form the date input gives, in local time (toISOString would shift to UTC).
function toISO(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function addDays(d, n) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}

function startOfWeekOf(d) {
    return addDays(d, -d.getDay());
}

function shortDate(d) {
    return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

const today = new Date();
let weekStart = startOfWeekOf(today);
const EVENT_STORAGE_KEY = "agenda-events";

function loadEvents() {
    const savedEvents = localStorage.getItem(EVENT_STORAGE_KEY);
    if (savedEvents === null) return [];

    const parsedEvents = JSON.parse(savedEvents);
    if (!Array.isArray(parsedEvents) || !parsedEvents.every(ev =>
        ev && typeof ev.title === "string" && typeof ev.date === "string"
    )) {
        throw new Error("Saved agenda events have an invalid format.");
    }

    return parsedEvents;
}

let events = loadEvents(); // { title, date: "YYYY-MM-DD" }

function saveEvents(nextEvents) {
    localStorage.setItem(EVENT_STORAGE_KEY, JSON.stringify(nextEvents));
    events = nextEvents;
}

let monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

const monthTitle = document.querySelector(".month-view .nav-label");
const monthGrid = document.querySelector(".month-grid");

function renderMonth() {
    const year = monthStart.getFullYear();
    const month = monthStart.getMonth();
    monthTitle.textContent = monthStart.toLocaleDateString(undefined, { month: "long", year: "numeric" });

    const cells = [];
    for (let i = 0; i < monthStart.getDay(); i++) {
        const emptyCell = document.createElement("div");
        emptyCell.className = "month-cell empty";
        cells.push(emptyCell);
    }

    const daysInMonth = new Date(year, month + 1, 0).getDate();
    for (let day = 1; day <= daysInMonth; day++) {
        const iso = toISO(new Date(year, month, day));
        const cell = document.createElement("div");
        cell.className = "month-cell";
        cell.classList.toggle("today", iso === toISO(today));

        const num = document.createElement("span");
        num.className = "cell-num";
        num.textContent = day;
        cell.appendChild(num);

        events.filter(ev => ev.date === iso).forEach(function (ev) {
            const title = document.createElement("div");
            title.className = "cell-event";
            title.textContent = ev.title;
            title.title = ev.title; // full text on hover when it is cut off
            cell.appendChild(title);
        });

        cells.push(cell);
    }

    monthGrid.replaceChildren(...cells);
}

function showMonth(start) {
    monthStart = start;
    renderMonth();
}

document.getElementById("prev-month").addEventListener("click", () => showMonth(new Date(monthStart.getFullYear(), monthStart.getMonth() - 1, 1)));
document.getElementById("next-month").addEventListener("click", () => showMonth(new Date(monthStart.getFullYear(), monthStart.getMonth() + 1, 1)));
document.getElementById("this-month").addEventListener("click", () => showMonth(new Date(today.getFullYear(), today.getMonth(), 1)));

const weekLabel = document.querySelector(".planner .nav-label");
const dayEls = document.querySelectorAll(".day[data-weekday]");

function eventItem(ev) {
    const item = document.createElement("li");

    const label = document.createElement("span");
    label.textContent = ev.title;

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "×";
    deleteButton.className = "delete-event";
    deleteButton.setAttribute("aria-label", `Delete ${ev.title}`);
    deleteButton.addEventListener("click", function () {
        saveEvents(events.filter(event => event !== ev));
        render();
    });

    item.append(label, deleteButton);
    return item;
}

function render() {
    const weekEnd = addDays(weekStart, 6);
    weekLabel.textContent = `${shortDate(weekStart)} – ${shortDate(weekEnd)}, ${weekEnd.getFullYear()}`;

    dayEls.forEach(function (dayEl) {
        const date = addDays(weekStart, Number(dayEl.dataset.weekday));
        const iso = toISO(date);
        dayEl.dataset.date = iso;
        dayEl.querySelector(".date-num").textContent = shortDate(date);
        dayEl.classList.toggle("today", iso === toISO(today));
        dayEl.querySelector("ul").replaceChildren(...events.filter(ev => ev.date === iso).map(eventItem));
    });

    renderMonth();
}

function showWeek(start) {
    weekStart = start;
    render();
}

document.getElementById("prev-week").addEventListener("click", () => showWeek(addDays(weekStart, -7)));
document.getElementById("next-week").addEventListener("click", () => showWeek(addDays(weekStart, 7)));
document.getElementById("this-week").addEventListener("click", () => showWeek(startOfWeekOf(today)));

const dialog = document.getElementById("event-dialog");
const eventForm = dialog.querySelector("form");
const titleInput = document.getElementById("event-title");
const dateInput = document.getElementById("event-date");

dayEls.forEach(function (dayEl) {
    dayEl.querySelector(".add-event").addEventListener("click", function () {
        titleInput.value = "";
        dateInput.value = dayEl.dataset.date;
        dialog.showModal();
    });
});

eventForm.addEventListener("submit", function (e) {
    if (!e.submitter || e.submitter.value !== "add") return;

    saveEvents([...events, { title: titleInput.value, date: dateInput.value }]);
    // Jump to the event's week so a date changed in the dialog is still visible.
    showWeek(startOfWeekOf(parseLocalDate(dateInput.value)));
});

render();

function addDays(d, n) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}

function startOfWeekOf(d) {
    return addDays(d, -d.getDay());
}

function shortDate(d) {
    return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

const today = new Date();
let weekStart = startOfWeekOf(today);
// shortcut: events live in memory only and are lost on refresh; add localStorage when they must persist.
const events = []; // { title, date: "YYYY-MM-DD" }

let monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

const monthTitle = document.querySelector(".month-view .nav-label");
const monthGrid = document.querySelector(".month-grid");

function renderMonth() {
    const year = monthStart.getFullYear();
    const month = monthStart.getMonth();
    monthTitle.textContent = monthStart.toLocaleDateString(undefined, { month: "long", year: "numeric" });

    const cells = [];
    for (let i = 0; i < monthStart.getDay(); i++) {
        const emptyCell = document.createElement("div");
        emptyCell.className = "month-cell empty";
        cells.push(emptyCell);
    }

    const daysInMonth = new Date(year, month + 1, 0).getDate();
    for (let day = 1; day <= daysInMonth; day++) {
        const iso = toISO(new Date(year, month, day));
        const cell = document.createElement("div");
        cell.className = "month-cell";
        cell.classList.toggle("today", iso === toISO(today));

        const num = document.createElement("span");
        num.className = "cell-num";
        num.textContent = day;
        cell.appendChild(num);

        events.filter(ev => ev.date === iso).forEach(function (ev) {
            const title = document.createElement("div");
            title.className = "cell-event";
            title.textContent = ev.title;
            title.title = ev.title; // full text on hover when it is cut off
            cell.appendChild(title);
        });

        cells.push(cell);
    }

    monthGrid.replaceChildren(...cells);
}

function showMonth(start) {
    monthStart = start;
    renderMonth();
}

document.getElementById("prev-month").addEventListener("click", () => showMonth(new Date(monthStart.getFullYear(), monthStart.getMonth() - 1, 1)));
document.getElementById("next-month").addEventListener("click", () => showMonth(new Date(monthStart.getFullYear(), monthStart.getMonth() + 1, 1)));
document.getElementById("this-month").addEventListener("click", () => showMonth(new Date(today.getFullYear(), today.getMonth(), 1)));

const weekLabel = document.querySelector(".planner .nav-label");
const dayEls = document.querySelectorAll(".day[data-weekday]");

function eventItem(ev) {
    const item = document.createElement("li");

    const label = document.createElement("span");
    label.textContent = ev.title;

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "×";
    deleteButton.className = "delete-event";
    deleteButton.setAttribute("aria-label", `Delete ${ev.title}`);
    deleteButton.addEventListener("click", function () {
        events.splice(events.indexOf(ev), 1);
        render();
    });

    item.append(label, deleteButton);
    return item;
}

function render() {
    const weekEnd = addDays(weekStart, 6);
    weekLabel.textContent = `${shortDate(weekStart)} – ${shortDate(weekEnd)}, ${weekEnd.getFullYear()}`;

    dayEls.forEach(function (dayEl) {
        const date = addDays(weekStart, Number(dayEl.dataset.weekday));
        const iso = toISO(date);
        dayEl.dataset.date = iso;
        dayEl.querySelector(".date-num").textContent = shortDate(date);
        dayEl.classList.toggle("today", iso === toISO(today));
        dayEl.querySelector("ul").replaceChildren(...events.filter(ev => ev.date === iso).map(eventItem));
    });

    renderMonth();
}

function showWeek(start) {
    weekStart = start;
    render();
}

document.getElementById("prev-week").addEventListener("click", () => showWeek(addDays(weekStart, -7)));
document.getElementById("next-week").addEventListener("click", () => showWeek(addDays(weekStart, 7)));
document.getElementById("this-week").addEventListener("click", () => showWeek(startOfWeekOf(today)));

const dialog = document.getElementById("event-dialog");
const eventForm = dialog.querySelector("form");
const titleInput = document.getElementById("event-title");
const dateInput = document.getElementById("event-date");

dayEls.forEach(function (dayEl) {
    dayEl.querySelector(".add-event").addEventListener("click", function () {
        titleInput.value = "";
        dateInput.value = dayEl.dataset.date;
        dialog.showModal();
    });
});

eventForm.addEventListener("submit", function (e) {
    if (!e.submitter || e.submitter.value !== "add") return;

    events.push({ title: titleInput.value, date: dateInput.value });
    // Jump to the event's week so a date changed in the dialog is still visible.
    showWeek(startOfWeekOf(parseLocalDate(dateInput.value)));
});

render();
