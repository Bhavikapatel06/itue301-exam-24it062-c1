# SwiftParcel — Courier Booking & Tracking System

## Frontend Lazy-Loading Build Evidence (`AgentPanel`)

| Build Variant | Main JS Bundle (`dist/assets/index-*.js`) | Separate `AgentPanel` Chunk |
| --- | --- | --- |
| Before lazy loading (eager import) | `175.53 kB` (gzip: `56.95 kB`) | None |
| After lazy loading (`React.lazy` + `Suspense`) | `176.59 kB` (gzip: `57.48 kB`) | `AgentPanel-BJarBJZs.js` — `0.37 kB` (gzip: `0.26 kB`) |
