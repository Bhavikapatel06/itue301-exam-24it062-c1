# SwiftParcel — Courier Booking & Tracking System

**ITUE301 · AWDF Practical Examination (Set A)**  
A simple full-stack courier booking and parcel tracking web app built with React (Vite), Express, and MongoDB Atlas.

---

## Tech Stack

- **Frontend:** React 18, Vite, React Router DOM
- **Backend:** Node.js, Express, Mongoose, JWT (`jsonwebtoken`), `bcrypt`, `node-cache`, Node.js `EventEmitter`
- **Database:** MongoDB Atlas (`Customer`, `Hub`, `Parcel` collections)

---

## Project Folder Structure

```text
awdf_exam/
├── backend/
│   ├── config/db.js                  # MongoDB connection
│   ├── events/parcelEvents.js        # Shared EventEmitter instance
│   ├── listeners/notificationListener.js  # Async 2s SMS simulation listener
│   ├── middleware/
│   │   ├── authGuard.js              # Checks Bearer JWT token (401)
│   │   ├── authorize.js              # Checks allowed user roles (403)
│   │   ├── errorHandler.js           # 404 and global JSON error handler
│   │   ├── requestLogger.js          # Logs method, path, status, response time
│   │   └── validateParcel.js         # Validates parcel input before DB call (400)
│   ├── models/
│   │   ├── Customer.js               # Customer schema & validation
│   │   ├── Hub.js                    # Hub schema & validation
│   │   └── Parcel.js                 # Parcel schema & validation
│   ├── routes/
│   │   ├── authRoutes.js             # Register & login endpoints
│   │   ├── hubRoutes.js              # Hub list (cached) & toggle endpoints
│   │   └── parcelRoutes.js           # Book, my parcels, cancel, status endpoints
│   ├── cache.js                      # node-cache instance (60s TTL)
│   ├── seed.js                       # Seeds 4 hubs and 1 agent account
│   └── server.js                     # Express app setup and middleware order
└── frontend/
    └── src/
        ├── components/
        │   ├── NavBar.jsx            # Role-based navigation links
        │   ├── ParcelCard.jsx        # Presentational parcel card component
        │   └── ProtectedRoute.jsx    # Route guard for token and role
        ├── context/AuthContext.jsx   # Global auth state (customer, token, role)
        ├── pages/
        │   ├── LoginPage.jsx         # Customer login, sign up, and agent login
        │   ├── BookParcelPage.jsx    # Booking form with live charge estimate
        │   ├── MyParcelsPage.jsx     # Customer parcel list with filter & cancel
        │   └── AgentPanel.jsx        # Lazy-loaded agent status update panel
        ├── api.js                    # Reads VITE_API_URL
        ├── App.jsx                   # Routes + React.lazy / Suspense
        └── index.css                 # Clean UI styling
```

---

## How to Run the Project

### 1. Backend Setup
Create `backend/.env`:
```env
PORT=5000
MONGO_URI=<your-mongodb-atlas-connection-string>
JWT_SECRET=<your-jwt-secret>
```
Install packages, seed initial hubs & agent account, and start the server:
```powershell
cd backend
npm install
node seed.js
npm start
```

### 2. Frontend Setup
Create `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000
```
Install packages and start Vite:
```powershell
cd frontend
npm install
npm run dev
```

### Demo Accounts
- **Customer:** Click **Sign Up** on `/` to register a new customer account.
- **Delivery Agent:** Use the **Agent Login** tab on `/` (`agent@swiftparcel.com` / `agent123`).

---

## Task 1: React Component Architecture, Routing and State

- Built the React app using Vite with separate `pages/` and `components/` folders.
- Created `AuthContext` to hold `{ customer, token, role }`, `login()`, and `logout()`.
- Created `ProtectedRoute` to redirect users without a token to `/`, and redirect non-agent users away from `/agent` to `/my-parcels`.
- Created `NavBar` using React Router links (no full-page reload):
  - **Customer / Guest:** `Login`, `Book Parcel`, `My Parcels`
  - **Agent:** `Login`, `Agent Panel`
- Created `ParcelCard` to display `trackingId`, `destinationCity`, `weightKg`, `serviceType`, `status`, and `charge`, with a colored status badge, an `EXPRESS` tag for express parcels, and a `Cancel` button only when `status === "booked"`.
- Created `BookParcelPage` with controlled inputs (`originHubId`, `destinationCity`, `weightKg`, `serviceType`) and a live **Estimated charge** calculated directly during render:
  `charge = round((50 + 20 * weightKg) * (express ? 1.5 : 1))`.

---

## Task 2: API Consumption, Lazy Loading and Measured Performance

- Connected frontend pages to the Express backend using `VITE_API_URL`.
- `MyParcelsPage` calls `GET /api/v1/parcels/my` inside `useEffect()`, sends `Authorization: Bearer <token>`, shows a loading message, shows `"Unable to load your parcels. Please try again."` on error, logs out on `401`, and uses a `finally` block to stop loading.
- Added a client-side status dropdown (`All | booked | in-transit | out-for-delivery | delivered | cancelled`) that filters the fetched array without calling the API again.
- Wired `onCancel` to `PATCH /api/v1/parcels/:id/cancel` (updates only that parcel in state) and wired `BookParcelPage` to `POST /api/v1/parcels` to show the returned `trackingId`.
- Lazy-loaded `AgentPanel` using `React.lazy` and `Suspense` with fallback `"Loading agent tools…"`.

### Bundle Size Evidence (`npm run build`)

| Build Variant | Main JS Bundle (`dist/assets/index-*.js`) | Separate `AgentPanel` Chunk |
| --- | --- | --- |
| Before lazy loading (eager import) | `175.53 kB` (gzip: `56.95 kB`) | None |
| After lazy loading (`React.lazy` + `Suspense`) | `176.59 kB` (gzip: `57.48 kB`) | `AgentPanel-BJarBJZs.js` — `0.37 kB` (gzip: `0.26 kB`) |

---

## Task 3: Express REST API, Middleware Pipeline and JWT Authentication

### Middleware Order (`server.js`)
`cors()` -> `requestLogger` -> `express.json()` -> API Routers (`/api/v1/*`) -> `notFoundHandler (404)` -> `errorHandler`

- **requestLogger:** Uses `res.on("finish")` to log `[METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]`.
- **authGuard:** Verifies the Bearer JWT token and sets `req.user = { id, role }`, returning `401` if missing, invalid, or expired.
- **authorize(...roles):** Returns `403` if `req.user.role` is not allowed.
- **validateParcel:** Checks `originHubId`, `destinationCity`, `weightKg`, and `serviceType`, returning `400` before any database call.
- Passwords are hashed with `bcrypt`, registration always forces `role: "customer"`, and password hashes are never returned in any response.

### REST API Endpoints

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Public | Register a new customer (`role: "customer"`) |
| `POST` | `/api/v1/auth/login` | Public | Verify password and return 1h JWT |
| `GET` | `/api/v1/hubs` | Public | List hubs (cached 60s) |
| `PATCH` | `/api/v1/hubs/:id` | Agent | Toggle hub `isOperational` & clear cache |
| `POST` | `/api/v1/parcels` | Customer | Book a parcel and emit `parcel-booked` |
| `GET` | `/api/v1/parcels/my` | Customer | Get logged-in customer's parcels |
| `GET` | `/api/v1/parcels` | Agent | List all parcels for status management |
| `PATCH` | `/api/v1/parcels/:id/cancel` | Owner | Cancel own `booked` parcel (`403` if not owner) |
| `PATCH` | `/api/v1/parcels/:id/status` | Agent | Move parcel to next status |

### Richardson Maturity Model
This API reaches **Richardson Maturity Model Level 2** because it uses clear resource URLs (`/api/v1/hubs`, `/api/v1/parcels`) and proper HTTP methods (`GET`, `POST`, `PATCH`) with standard HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because responses return plain JSON without HATEOAS hypermedia links.

---

## Task 5: Caching, Event-Driven Processing and Scaling Analysis

### (a) & (b) In-Memory Caching (`node-cache`, 60s TTL)
- `GET /api/v1/hubs` stores hubs under key `hubs:all` for 60 seconds and sets header `X-Cache: MISS` (from MongoDB) or `X-Cache: HIT` (from memory).
- `PATCH /api/v1/hubs/:id` deletes `hubs:all` so the next `GET` fetches fresh data from MongoDB (`MISS`).

| Cache Status (`X-Cache`) | Run 1 | Run 2 | Run 3 | Average |
| --- | --- | --- | --- | --- |
| `MISS` (MongoDB query) | `55.13 ms` | `37.38 ms` | `48.84 ms` | `47.12 ms` |
| `HIT` (`node-cache` memory) | `3.68 ms` | `17.63 ms` | `1.66 ms` | `7.66 ms` |

**Interpretation:** Reading from `node-cache` lowers average response time from `47.12 ms` to `7.66 ms` (~6.2× faster) because data comes straight from RAM instead of waiting for MongoDB Atlas network round-trips.

### (c) Event-Driven Background Notification (`EventEmitter`)
- `events/parcelEvents.js` exports one shared `ParcelEventEmitter` instance.
- After saving a parcel in `POST /api/v1/parcels`, it emits `parcel-booked` and immediately returns `201`.
- `listeners/notificationListener.js` catches errors safely and runs a 2-second simulated SMS delay in the background.

```text
[NOTIFY] start 2026-12-08T08:48:26.500Z — Sending SMS for SP-706448-219 (Vadodara) to notify_1796719706115@test.com
[POST] [/api/v1/parcels] [201] [76.05 ms]
[NOTIFY] done 2026-12-08T08:48:28.502Z — SMS delivered for SP-706448-219
```

### (d) Scaling Analysis (3 Instances Behind a Load Balancer)
With 3 backend instances behind a load balancer, `node-cache` creates three separate in-memory caches, so updating a hub on one instance only clears that instance's cache while the other two return old data until the 60s timer expires. In the same way, an in-process `EventEmitter` only works inside one Node.js process, so pending notification jobs are lost if that instance crashes and cannot be shared with other instances. To fix this, replace `node-cache` with a shared cache like **Redis** and replace `EventEmitter` with a persistent job queue like **BullMQ (Redis) or RabbitMQ**. Moving cache and background jobs outside the app keeps each backend instance **stateless**, so any instance can serve any user request safely.

---

## Demonstration Flow

1. Start the backend (`cd backend && npm start`) and frontend (`cd frontend && npm run dev`).
2. On `/`, click **Sign Up** to create a customer account, then log in.
3. Open **Book Parcel** (`/book`), pick an origin hub, enter destination city, weight, and service type, check the live charge estimate, and submit to receive a `trackingId`.
4. View and filter parcels on **My Parcels** (`/my-parcels`), cancel a `booked` parcel, or log in via **Agent Login** (`agent@swiftparcel.com` / `agent123`) to advance parcel statuses on **Agent Panel** (`/agent`).

