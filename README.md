# SwiftParcel — Courier Booking & Tracking System

## Frontend Lazy-Loading Build Evidence (`AgentPanel`)

| Build Variant | Main JS Bundle (`dist/assets/index-*.js`) | Separate `AgentPanel` Chunk |
| --- | --- | --- |
| Before lazy loading (eager import) | `175.53 kB` (gzip: `56.95 kB`) | None |
| After lazy loading (`React.lazy` + `Suspense`) | `176.59 kB` (gzip: `57.48 kB`) | `AgentPanel-BJarBJZs.js` — `0.37 kB` (gzip: `0.26 kB`) |

## REST API — Richardson Maturity Model

The SwiftParcel API reaches **Richardson Maturity Model Level 2** because it models domain entities as distinct resource URIs (`/api/v1/hubs`, `/api/v1/parcels`) and uses semantic HTTP verbs (`GET`, `POST`, `PATCH`) with appropriate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because responses return clean JSON payloads without hypermedia control links (HATEOAS).

