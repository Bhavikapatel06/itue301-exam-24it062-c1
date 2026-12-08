# SwiftParcel — Courier Booking & Tracking System

## Frontend Lazy-Loading Build Evidence (`AgentPanel`)

| Build Variant | Main JS Bundle (`dist/assets/index-*.js`) | Separate `AgentPanel` Chunk |
| --- | --- | --- |
| Before lazy loading (eager import) | `175.53 kB` (gzip: `56.95 kB`) | None |
| After lazy loading (`React.lazy` + `Suspense`) | `176.59 kB` (gzip: `57.48 kB`) | `AgentPanel-BJarBJZs.js` — `0.37 kB` (gzip: `0.26 kB`) |

## REST API — Richardson Maturity Model

The SwiftParcel API reaches **Richardson Maturity Model Level 2** because it models domain entities as distinct resource URIs (`/api/v1/hubs`, `/api/v1/parcels`) and uses semantic HTTP verbs (`GET`, `POST`, `PATCH`) with appropriate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because responses return clean JSON payloads without hypermedia control links (HATEOAS).

## Hub Caching Response-Time Evidence (`GET /api/v1/hubs`)

Measured against MongoDB Atlas (`node-cache` 60-second TTL, invalidated on `PATCH /api/v1/hubs/:id`):

| Cache Status (`X-Cache`) | Run 1 | Run 2 | Run 3 | Average |
| --- | --- | --- | --- | --- |
| `MISS` (MongoDB query) | `55.13 ms` | `37.38 ms` | `48.84 ms` | `47.12 ms` |
| `HIT` (`node-cache` memory) | `3.68 ms` | `17.63 ms` | `1.66 ms` | `7.66 ms` |

Serving `/api/v1/hubs` from `node-cache` cuts average response time from `47.12 ms` to `7.66 ms` (~6.2× faster) because repeated reads return straight from RAM without incurring MongoDB Atlas network and query latency.

## Event-Driven Notification Console Evidence (`POST /api/v1/parcels`)

```text
[NOTIFY] start 2026-12-08T08:48:26.500Z — Sending SMS for SP-706448-219 (Vadodara) to notify_1796719706115@test.com
[POST] [/api/v1/parcels] [201] [76.05 ms]
[NOTIFY] done 2026-12-08T08:48:28.502Z — SMS delivered for SP-706448-219
```

## Scaling Analysis (3 Backend Instances Behind a Load Balancer)

With 3 backend instances behind a load balancer, `node-cache` creates three isolated in-memory caches, so a `PATCH /api/v1/hubs/:id` invalidation on one instance leaves the other two serving stale hub data until their 60s TTL expires. Likewise, an in-process `EventEmitter` fires listeners only inside the originating Node.js process, so pending SMS jobs are lost if that instance crashes or restarts and cannot be distributed to other instances or worker nodes. To fix this, replace `node-cache` with a shared external cache such as **Redis** and replace the in-process `EventEmitter` with a persistent message broker or queue such as **BullMQ (Redis) or RabbitMQ**. Externalizing both cache and background job state preserves **stateless service design**, allowing any instance behind the load balancer to handle any request consistently.
