# Campus Event Management System

A simple portal where students can explore campus events, view event details and register through a form. Built with plain HTML, CSS and JavaScript, so there is no build step and it deploys to Vercel as a static site.

## Problem statement

Information about college events is often spread across multiple channels, making it difficult for students to discover events and manage registrations.

## Features

- **List upcoming events**: past events are hidden automatically and the rest are sorted by date.
- **Search**: find events by name, venue, category or keyword.
- **Filter by category**: Technical, Workshop, Sports, Cultural and Career.
- **Event details**: date, time, venue, seats left and description in a pop-up.
- **Register through a form**: name, college email, department and year, with validation.
- **View submitted registrations**: the "My registrations" tab lists everything you registered for and lets you cancel.
- **Seat tracking and duplicate protection**: a full event closes registration, and the same email cannot register twice for one event.
- Responsive layout, keyboard friendly, light and dark mode.

## Two-day scope

- Sample event data lives in the `EVENTS` array at the top of `script.js`.
- Registrations are stored in the browser's `localStorage` (key: `campusEventRegistrations`), so they stay on the same device and browser.
- Shared multi-user registration (a real backend) is optional and not included.

## Project structure

```
campus-events/
├── index.html   # page structure, event modal and form
├── style.css    # styling
├── script.js    # sample data, search/filter, registration logic
└── README.md
```

## Run locally

1. Download or clone the folder.
2. Open `index.html` in a browser, or serve it with any static server:
   ```bash
   npx serve .
   ```

## Deploy to Vercel

**Option 1: Vercel CLI**
```bash
npm i -g vercel
cd campus-events
vercel        # follow the prompts, then run "vercel --prod" for production
```

**Option 2: GitHub + Vercel dashboard**
1. Push this folder to a GitHub repository.
2. Go to vercel.com, choose **Add New > Project** and import the repository.
3. Framework preset: **Other**. Leave build command and output directory empty.
4. Click **Deploy**.

## Customising

- **Add or edit events**: change objects in the `EVENTS` array in `script.js` (`id`, `title`, `category`, `date`, `time`, `venue`, `seats`, `desc`). Use fixed dates like `"2026-12-20"` for real events. The sample data uses `daysFromNow(n)` so the demo always shows upcoming events.
- **Reset registrations**: clear site data in the browser, or run `localStorage.removeItem("campusEventRegistrations")` in the console.

## Possible next steps

- Add a backend (Vercel Functions with a database such as Supabase or MongoDB) for shared registrations.
- Admin page to create events and export registrations as CSV.
- Email confirmation after registering.
