class event 
{
    constructor(title, time, date, description) 
    {
        this.title = title;
        this.time = time;
        this.date = date;
        this.description = description;
    }

    destroy() 
    {
        this.title = null;
        this.time = null;
        this.date = null;
        this.description = null;
    }
}

function parseLocalDate(value) {
    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, month - 1, day);
}

const today = new Date();
const startOfWeek = new Date(today);
startOfWeek.setDate(today.getDate() - today.getDay());

const endOfWeek = new Date(startOfWeek.getFullYear(), startOfWeek.getMonth(), startOfWeek.getDate() + 6);

const weekdayButtons = {};
document.querySelectorAll(".day[data-weekday]").forEach(function (dayEl) {
    weekdayButtons[dayEl.dataset.weekday] = dayEl.querySelector("button");
});
const nextWeekButton = document.querySelector(".day.next-week button");

document.querySelectorAll(".day[data-weekday]").forEach(function (dayEl) {
    const cellDate = new Date(startOfWeek);
    cellDate.setDate(startOfWeek.getDate() + Number(dayEl.dataset.weekday));

    const dateLabel = document.createElement("span");
    dateLabel.className = "date-num";
    dateLabel.textContent = cellDate.toLocaleDateString(undefined, { month: "short", day: "numeric" });
    dayEl.querySelector("h2").appendChild(dateLabel);

    if (cellDate.toDateString() === today.toDateString()) {
        dayEl.classList.add("today");
    }
});

const dialog = document.getElementById("event-dialog");
const eventForm = dialog.querySelector("form");
const titleInput = document.getElementById("event-title");
const dateInput = document.getElementById("event-date");
const storageStatus = document.getElementById("storage-status");
const storageKey = "agenda-events";
const events = [];

let activeButton = null;

function showStorageStatus(message) {
    storageStatus.textContent = message;
}

function isValidSavedEvent(savedEvent) {
    if (!savedEvent
        || typeof savedEvent.title !== "string"
        || typeof savedEvent.date !== "string"
        || !/^\d{4}-\d{2}-\d{2}$/.test(savedEvent.date)) {
        return false;
    }

    const [year, month, day] = savedEvent.date.split("-").map(Number);
    const parsedDate = new Date(0);
    parsedDate.setFullYear(year, month - 1, day);

    return parsedDate.getFullYear() === year
        && parsedDate.getMonth() === month - 1
        && parsedDate.getDate() === day;
}

function loadEvents() {
    try {
        const savedEvents = localStorage.getItem(storageKey);
        if (savedEvents === null) return [];

        const parsedEvents = JSON.parse(savedEvents);
        if (!Array.isArray(parsedEvents) || parsedEvents.some(function (savedEvent) {
            return !isValidSavedEvent(savedEvent);
        })) {
            throw new Error("Stored events have an invalid format.");
        }

        return parsedEvents;
    } catch {
        showStorageStatus("Saved events could not be loaded. New events can still be added.");
        return [];
    }
}

function saveEvents() {
    try {
        localStorage.setItem(storageKey, JSON.stringify(events.map(function (savedEvent) {
            return { title: savedEvent.title, date: savedEvent.date };
        })));
        showStorageStatus("");
    } catch {
        showStorageStatus("Events could not be saved and may be lost when you leave this page.");
    }
}

function renderEvent(newEvent) {
    const item = document.createElement("li");

    const label = document.createElement("span");
    label.textContent = `${newEvent.title} — ${newEvent.date}`;
    item.appendChild(label);

    const calendarItem = addCalendarEvent(newEvent.date, newEvent.title);

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "×";
    deleteButton.className = "delete-event";
    deleteButton.addEventListener("click", function () {
        const eventIndex = events.indexOf(newEvent);
        if (eventIndex !== -1) {
            events.splice(eventIndex, 1);
        }
        newEvent.destroy();
        item.remove();
        removeCalendarEvent(calendarItem);
        saveEvents();
    });
    item.appendChild(deleteButton);

    const enteredDate = parseLocalDate(newEvent.date);
    const targetButton = enteredDate > endOfWeek
        ? nextWeekButton
        : (weekdayButtons[enteredDate.getDay()] || activeButton);

    targetButton.insertAdjacentElement("beforebegin", item);
}

loadEvents().forEach(function (savedEvent) {
    const restoredEvent = new event(savedEvent.title, null, savedEvent.date, null);
    events.push(restoredEvent);
    renderEvent(restoredEvent);
});

document.querySelectorAll(".day").forEach(function (dayEl) {
    const button = dayEl.querySelector("button");

    button.addEventListener("click", function () {
        activeButton = button;
        titleInput.value = "";
        dateInput.value = "";
        dialog.showModal();
    });
});

eventForm.addEventListener("submit", function (e) {
    if (!e.submitter || e.submitter.value !== "add" || !activeButton) return;

    const newEvent = new event(titleInput.value, null, dateInput.value, null);
    events.push(newEvent);
    renderEvent(newEvent);
    saveEvents();
});
