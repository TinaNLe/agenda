# Agenda

A lightweight weekly planner that runs entirely in the browser. Add events to any day, flip between a week-at-a-glance **agenda** view and a monthly **calendar** view, and your events are saved automatically in the browser — no account, backend, or build step needed.

## Features

- **Weekly agenda view** – Sunday through Saturday laid out across two "pages" like a paper planner (stacks into one column on narrow screens).
- **Monthly calendar view** – a 7-column month grid showing each day's events; long titles are truncated with the full text on hover.
- **Quick view toggle** – switch between Agenda and Calendar with the toggle at the top of the page.
- **Navigation** – step forward and back by week or month, or jump back with **Today**. The current day is highlighted in both views.
- **Add events** – click **+ Add event** on any day, enter a title, and optionally change the date. The agenda jumps to the event's week after it's added.
- **Delete events** – remove an event with the **×** button next to it.
- **Persistent storage** – events are kept in `localStorage`, so they survive page reloads.
- **Welcome screen** – a simple landing page that leads into the planner.

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) and npm (only needed for the local dev server)

### Run locally

```bash
git clone https://github.com/TinaNLe/agenda.git
cd agenda
npm install
npm run dev
```

`npm run dev` starts [live-server](https://www.npmjs.com/package/live-server), opens `welcome.html` in your browser, and reloads the page whenever you save a file.

Since the app is plain HTML, CSS, and JavaScript, you can also just open `welcome.html` (or `index.html`) directly in a browser.

## Usage

1. On the welcome screen, click **Begin filling agenda**.
2. In the agenda view, click **+ Add event** under a day.
3. Type a title, adjust the date if needed, and click **Add**.
4. Use **‹** / **›** to move between weeks and **Today** to return to the current week.
5. Flip the toggle at the top to **Calendar** to see the whole month.

## Project structure

```
agenda/
├── welcome.html   # Landing page with a link into the planner
├── index.html     # Main app: agenda view, calendar view, and add-event dialog
├── index.css      # Styles for the welcome page and both views
├── index.js       # Date helpers, event storage, week/month rendering, add/delete
├── nav.js         # Agenda ⇄ Calendar view toggle
├── calendar.js    # Earlier month-grid prototype (not loaded by index.html)
└── package.json   # Dev script (live-server)
```

## How data is stored

Events are saved in the browser's `localStorage` under the key `agenda-events` as a JSON array:

```json
[
  { "title": "Dentist appointment", "date": "2026-12-04" }
]
```

Dates use the local `YYYY-MM-DD` format. Because storage is per-browser, events won't sync between devices or browsers. To clear all events, run this in the browser console:

```js
localStorage.removeItem("agenda-events");
```

## Tech stack

- HTML, CSS, and vanilla JavaScript (no frameworks)
- Native `<dialog>` element for the add-event form
- [live-server](https://www.npmjs.com/package/live-server) for local development

## License

ISC (as listed in `package.json`).
