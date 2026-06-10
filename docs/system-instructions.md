# AeroTrack System Instructions

## Development setup

1. Install Node.js if not already installed.
2. From the project root, run:

```bash
npm install
```

3. Start the local server:

```bash
npm start
```

4. Open `http://localhost:8080` in your browser.

## Working with datasets

- `data/sample-dataset.json` is the primary dataset used by the UI.
- Add or edit bag records inside `BAGS`.
- Add new transfer rows in `TRANSFERS`.
- Update alert content in `ALERTS_DATA`.
- Add new event feed items in `FEED_EVENTS`.
- Use `QUERIES` to keep the SQL snippets aligned with the schema and planned analytics.

## Adding new features

### New UI panels

- Add a new `<button data-tab="yourtab">` in `index.html`.
- Add a matching `.panel` with `id="tab-yourtab"`.
- Update `src/app.js` to render content for the new panel.

### Backend integration

- Replace `loadDataset()` with API fetches such as `/api/bags`.
- Move sample dataset objects into endpoint responses.
- Use a server-side database schema that matches `SCHEMA_TABLES`.

### Datasets and sample generation

- For larger datasets, generate JSON programmatically.
- Keep the sample dataset format consistent:
  - `BAGS` keyed by `tag_number`
  - arrays for `TRANSFERS`, `ALERTS_DATA`, `FEED_EVENTS`
  - `SCHEMA_TABLES` and `RELS` support documentation and design

### System instructions and operations

- The app is currently a prototype. Real systems should include:
  - authenticated operator access
  - role-based views for operations, ground staff, and managers
  - real-time event ingestion from RFID and baggage handling systems
  - data persistence, auditing, and backfill support
  - monitoring of scan rates, router performance, and service-level targets

## Recommended next work items

1. Add a backend service and persist the dataset to a database.
2. Create an ingestion pipeline for RFID scan events.
3. Add a dedicated analytics panel for misconnect risk and delay heatmaps.
4. Add bag status filtering by flight, passenger, or location.
5. Add data export or CSV download for transfer logs.
