# AeroTrack Architecture

## Overview

AeroTrack is a baggage tracking dashboard prototype built as a static web application. It models airport baggage operations using a browser UI that visualizes: live bag status, transfer matrix, journey steps, database schema, alerts, and event history.

## Layers

- **Presentation layer**
  - `index.html` — page structure and navigation
  - `src/styles.css` — UI theming and responsive layout
  - `src/app.js` — view rendering and dataset binding

- **Data layer**
  - `data/sample-dataset.json` — sample dataset, domain entities, and queries

- **Documentation layer**
  - `docs/architecture.md` — architecture and system design
  - `docs/system-instructions.md` — developer guidance, dataset conventions, and extension notes

## Domain model

Key entities:

- `bags` — tracked baggage items with flight, passenger, and transfer status
- `bag_events` — event timeline history for each bag
- `transfers` — cross-flight baggage transfer records and window calculation
- `flights` — flight schedule and delay metadata
- `passengers` — passenger contact details and notification preferences
- `alerts` — operational alerts such as misconnects, delays, and RFID failures
- `scanners` — physical or manual scan devices responsible for baggage reads

## Data flow

1. The browser loads `data/sample-dataset.json`.
2. `src/app.js` parses the JSON and hydrates the dashboard.
3. User actions such as bag lookup or alert filtering update views instantly.
4. The live feed uses a simulated ticker to mimic event activity.

## Extension possibilities

### Backend API

- Add a REST API with endpoints for `/bags`, `/transfers`, `/alerts`, `/events`.
- Use Express, FastAPI, Spring Boot, or another backend framework.
- Persist data in PostgreSQL, MySQL, or a cloud datastore.

### Dataset ingestion

- Ingest baggage scan logs from RFID readers.
- Normalize events into the `bag_events` schema.
- Derive transfer risk scores and misconnect predictions.

### Analytics and ML

- Add predictive scoring for transfer risk based on MCT, delay, and scanner accuracy.
- Use historical data to predict missed connections and suggest reroutes.

### Notifications

- Implement passenger notification channels: SMS, email, mobile push.
- Add staff alerts and operational dashboards for baggage handlers.

## Deployment

This project can be hosted as static content on GitHub Pages, Netlify, or any static web server. For a production implementation, add a backend service and a database layer.
