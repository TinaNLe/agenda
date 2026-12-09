/* Convert a YYYY-MM-DD string into a local Date object. */
function parseLocalDate(value) {
    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, month - 1, day);
}

// Same "YYYY-MM-DD" form the date input gives, in local time (toISOString would shift to UTC).
/* Format a Date as a local YYYY-MM-DD string. */
function toISO(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/* Return a Date shifted by a number of days. */
function addDays(d, n) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}

/* Find the Sunday at the start of the given Date's week. */
function startOfWeekOf(d) {
    return addDays(d, -d.getDay());
}

/* Format a Date with its abbreviated month and day. */
function shortDate(d) {
    return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

const today = new Date();
let weekStart = startOfWeekOf(today);
const EVENT_STORAGE_KEY = "agenda-events";

/* Load and validate saved events from local storage. */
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

/* Persist events and update the in-memory event list. */
function saveEvents(nextEvents) {
    localStorage.setItem(EVENT_STORAGE_KEY, JSON.stringify(nextEvents));
    events = nextEvents;
}

let monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

const monthTitle = document.querySelector(".month-view .nav-label");
const monthGrid = document.querySelector(".month-grid");

/* Draw the month grid and place matching events in their dates. */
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

        cell.append(...events.filter(ev => ev.date === iso).map(cellEvent));

        // Click empty space in the day to type a new event there.
        cell.addEventListener("click", function (e) {
            if (e.target.closest(".cell-event")) return;
            cellEditor(cell, iso);
        });

        // Drop a dragged event here to move it to this day.
        cell.addEventListener("dragover", function (e) {
            if (draggedEvent) e.preventDefault();
        });
        cell.addEventListener("drop", function (e) {
            e.preventDefault();
            const moved = draggedEvent;
            draggedEvent = null;
            if (!moved || moved.date === iso) return;
            saveEvents(events.map(ev => ev === moved ? { ...ev, date: iso } : ev));
            render();
        });

        cells.push(cell);
    }

    monthGrid.replaceChildren(...cells);
}

let draggedEvent = null;

/* Create an editable, draggable, deletable event label for a calendar cell. */
function cellEvent(ev) {
    const el = document.createElement("div");
    el.className = "cell-event";
    el.title = ev.title; // full text on hover when it is cut off
    el.draggable = true;
    el.addEventListener("dragstart", function (e) {
        draggedEvent = ev;
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", ev.title); // Firefox won't start a drag without data
    });
    el.addEventListener("dragend", () => { draggedEvent = null; });
    el.addEventListener("click", () => cellEditor(el.parentElement, ev.date, ev, el));

    const label = document.createElement("span");
    label.className = "cell-title";
    label.textContent = ev.title;

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "×";
    deleteButton.className = "delete-event";
    deleteButton.setAttribute("aria-label", `Delete ${ev.title}`);
    deleteButton.addEventListener("click", function (e) {
        e.stopPropagation(); // don't also open the editor
        saveEvents(events.filter(event => event !== ev));
        el.remove();
        renderWeek();
    });

    el.append(label, deleteButton);
    return el;
}

// Type an event in place in the month grid: a new one at the end of `cell`, or, with `ev`,
// an existing one in place of its label `el`. Enter or clicking away saves (Enter on a new
// event also opens the next one); clearing the title deletes the event.
/* Open an inline editor for creating or updating a calendar event. */
function cellEditor(cell, iso, ev, el) {
    const input = document.createElement("input");
    input.className = "cell-event cell-edit";
    input.value = ev ? ev.title : "";
    input.setAttribute("aria-label", ev ? `Edit ${ev.title}` : "New event");
    if (el) el.replaceWith(input);
    else cell.append(input);
    input.focus();

    let done = false;
    function finish(next) {
        if (done) return; // removing the input below fires blur again
        done = true;
        const newTitle = input.value.trim();
        const saved = !newTitle ? null : ev ? { ...ev, title: newTitle } : { title: newTitle, date: iso };
        if (ev) saveEvents(events.flatMap(e => e !== ev ? [e] : saved ? [saved] : []));
        else if (saved) saveEvents([...events, saved]);
        // Swap only this event, not the whole grid, so a click on another event still lands.
        if (saved) input.replaceWith(cellEvent(saved));
        else input.remove();
        renderWeek();
        if (next && saved && !ev) cellEditor(cell, iso);
    }

    input.addEventListener("keydown", function (e) {
        if (e.key === "Enter") finish(true);
    });
    input.addEventListener("blur", () => finish(false));
}

/* Change the displayed month and redraw the month grid. */
function showMonth(start) {
    monthStart = start;
    renderMonth();
}

document.getElementById("prev-month").addEventListener("click", () => showMonth(new Date(monthStart.getFullYear(), monthStart.getMonth() - 1, 1)));
document.getElementById("next-month").addEventListener("click", () => showMonth(new Date(monthStart.getFullYear(), monthStart.getMonth() + 1, 1)));
document.getElementById("this-month").addEventListener("click", () => showMonth(new Date(today.getFullYear(), today.getMonth(), 1)));

const weekLabel = document.querySelector(".planner .nav-label");
const dayEls = document.querySelectorAll(".day[data-weekday]");

/* Create a deleteable event row for the weekly agenda. */
function eventItem(ev) {
    const item = document.createElement("li");
    item.classList.toggle("indent", ev.indent === true);

    const label = document.createElement("span");
    label.textContent = ev.title;
    label.addEventListener("click", function (e) {
        e.stopPropagation(); // don't also open a new row on the day
        startTyping(item.closest(".day"), ev.indent === true, { ev, item });
    });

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

/* Redraw both the week agenda and month calendar. */
function render() {
    renderWeek();
    renderMonth();
}

/* Populate the seven agenda days for the selected week. */
function renderWeek() {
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
}

/* Change the displayed week and redraw both views. */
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

// Type a new event straight onto the day's lines. Enter saves and starts the next line,
// Tab moves it one bullet in
// Backspace at the start of the row moves it back out
/* Open an inline editor for creating or updating a weekday event. */
function startTyping(dayEl, indent, editing) {
    const item = document.createElement("li");
    item.classList.toggle("indent", indent === true);
    const input = document.createElement("input");
    input.className = "new-event";
    input.setAttribute("aria-label", editing ? `Edit ${editing.ev.title}` : "New event");
    item.append(input);
    if (editing) {
        input.value = editing.ev.title;
        editing.item.replaceWith(item);
    } else {
        dayEl.querySelector("ul").append(item);
    }
    input.focus();

    let done = false;
    function finish(next) {
        if (done) return; // removing the row below fires blur again
        done = true;
        const title = input.value.trim();
        const isIndent = item.classList.contains("indent");
        let saved = null;
        if (editing) {
            // Clearing the title deletes the event
            saved = title ? { ...editing.ev, title, indent: isIndent } : null;
            saveEvents(events.flatMap(ev => ev !== editing.ev ? [ev] : saved ? [saved] : []));
        } else if (title) {
            saved = { title, date: dayEl.dataset.date, indent: isIndent };
            saveEvents([...events, saved]);
        }
        // Swap only this row, not the whole list: a full render() would replace the row the user
        // is clicking on right now, so that click would miss it.
        if (saved) item.replaceWith(eventItem(saved));
        else item.remove();
        renderMonth();
        if (next && title && !editing) startTyping(dayEl, isIndent);
    }

    input.addEventListener("keydown", function (e) {
        if (e.key === "Tab") {
            e.preventDefault();
            item.classList.add("indent");
        } else if (e.key === "Backspace" && input.selectionStart === 0 && input.selectionEnd === 0 && item.classList.contains("indent")) {
            // Backspace at the start of an indented row backs it out, like a doc editor.
            e.preventDefault();
            item.classList.remove("indent");
        } else if (e.key === "Enter") {
            finish(true);
        }
    });
    input.addEventListener("blur", () => finish(false));
}

dayEls.forEach(function (dayEl) {
    dayEl.addEventListener("click", function (e) {
        if (e.target.closest("button, input")) return;
        startTyping(dayEl);
    });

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