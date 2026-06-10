# AeroTrack — Airport Baggage Tracking Prototype

AeroTrack is a front-end prototype for an airport baggage tracking system. It presents a dashboard, bag lookup, journey flow, database schema, transfer matrix, and alert console.

## Included files

- `index.html` — main web UI entrypoint
- `src/styles.css` — UI styling
- `src/app.js` — application logic and rendering
- `data/sample-dataset.json` — sample dataset and domain model
- `docs/architecture.md` — system architecture and extension plan
- `docs/system-instructions.md` — developer instructions and next steps
- `package.json` — local development helper scripts
- `.gitignore` — ignore common Node artifacts
- `aerotrack.html` — original standalone UI file preserved as backup

## Run locally

1. Install dependencies:

```bash
npm install
```

2. Start the app:

```bash
npm start
```

3. Open `http://localhost:8080` in your browser.

## Extend the project

- Add real datasets in `data/sample-dataset.json`
- Replace the static frontend with a backend API
- Add analytics or a live operations stream
- Build schema scripts for Postgres, MySQL, or MongoDB
- Implement passenger notifications, redress, and machine learning scoring
