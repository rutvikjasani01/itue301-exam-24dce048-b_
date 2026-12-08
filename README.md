# MediSlot — Clinic Appointment Booking System

**ITUE301: Advanced Web Development Frameworks · Open-Book Practical Examination (Set B)**  
**CHARUSAT (CSPIT / DEPSTAR) · B.Tech. Semester 5 · AY 2026–27**

MediSlot is a full-stack clinic appointment booking platform where patients can register, log in, view available doctors with live fee calculation, book appointments, filter their bookings, and cancel upcoming visits. Doctors can toggle availability and advance patient visit statuses (`booked` → `checked-in` → `in-consultation` → `completed`). The backend uses in-memory caching (`node-cache`) for doctor listings and asynchronous background processing (`EventEmitter`) for SMS reminders.

---

## Technologies Used

- **Frontend:** React.js, Vite, React Router DOM, JavaScript, CSS, `useState`, `useEffect`, `useContext`, `React.lazy`, `Suspense`, Fetch API
- **Backend:** Node.js, Express.js, REST API, JWT (`jsonwebtoken`), `bcrypt`, Custom Middleware, `node-cache`, Node.js `EventEmitter`
- **Database:** MongoDB, Mongoose
- **Tools:** Git, GitHub, Postman / Thunder Client, MongoDB Compass

---

## Project Folder Structure

```text
itue301-exam-24dce048-b/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── AppointmentCard.jsx
│   │   │   ├── NavBar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── BookAppointmentPage.jsx
│   │   │   ├── MyAppointmentsPage.jsx
│   │   │   └── DoctorPanel.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── config/
│   │   ├── cache.js
│   │   └── db.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Doctor.js
│   │   └── Appointment.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── doctorController.js
│   │   └── appointmentController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── doctorRoutes.js
│   │   └── appointmentRoutes.js
│   ├── middleware/
│   │   ├── requestLogger.js
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── validateAppointment.js
│   │   └── errorHandler.js
│   ├── events/
│   │   └── appointmentEvents.js
│   ├── listeners/
│   │   └── reminderListener.js
│   ├── scripts/
│   │   └── seedDoctors.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── .gitignore
└── README.md
```

---

## Environment Variable Configuration

Create local `.env` files from the provided `.env.example` templates (never commit real `.env` files):

### Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env` and fill in your values:
```env
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=replace_with_a_strong_secret_key
PORT=5000
```

### Frontend (`frontend/.env`)
Copy `frontend/.env.example` to `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000
```

---

## MongoDB Setup & Doctor Seeding

1. Start your local MongoDB server (`mongod`) or use a MongoDB Atlas connection string in `backend/.env` (`MONGO_URI`).
2. Seed the initial doctors (at least 3 doctors, including 1 with `isAvailable: false`):
   ```bash
   cd backend
   node scripts/seedDoctors.js
   ```
   (Or run `npm run seed` inside `backend/`.)

---

## Backend Installation & Run Instructions

```bash
cd backend
npm install
node server.js
```
You can also start the backend with:
```bash
npm start
```
The API will listen on `http://localhost:5000` (or the `PORT` configured in `backend/.env`).

---

## Frontend Installation & Run Instructions

```bash
cd frontend
npm install
npm run dev
```
Open the local Vite URL (typically `http://localhost:5173`) in your browser.

---

## Test User & Doctor Setup

- **Patient account:** Register normally via `POST /api/v1/auth/register` or the Register tab on `/`. The backend always assigns `role: "patient"` and hashes the password with `bcrypt`.
- **Doctor account:** Register a user first via `/api/v1/auth/register`, then open MongoDB Compass (or `mongosh`), locate the user in the `users` collection, and update `role` from `"patient"` to `"doctor"`. Log in with that user's email and password to access `/doctor` and doctor-only endpoints.

---

## API Endpoints & Access Roles

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `POST` | `/api/v1/auth/register` | Public | Register a patient (`bcrypt` hash, role forced to `patient`) |
| `POST` | `/api/v1/auth/login` | Public | Verify password and issue 1-hour JWT (`id`, `role`) |
| `GET` | `/api/v1/doctors` | Public | List doctors with fees (cached 60s via `node-cache`) |
| `PATCH` | `/api/v1/doctors/:id` | Doctor | Toggle `isAvailable` and invalidate `doctors:all` cache |
| `POST` | `/api/v1/appointments` | Patient | Book an appointment, compute fee, emit reminder event |
| `GET` | `/api/v1/appointments/my` | Patient | List logged-in patient's appointments (newest first) |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Owner only | Cancel own `booked` appointment (`403` if not owner) |
| `PATCH` | `/api/v1/appointments/:id/status` | Doctor | Move appointment status forward one step |

---

## Richardson Maturity Model (Task 3)

This API reaches **Richardson Maturity Model Level 2** because it models distinct domain resources with dedicated URI endpoints (`/api/v1/doctors`, `/api/v1/appointments`) and uses proper HTTP verbs (`GET`, `POST`, `PATCH`) along with semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`). It does not implement Level 3 HATEOAS hypermedia links in JSON responses.

---

## Lazy Loading Bundle-Size Comparison (Task 2)

| Build Version | Main JS Bundle (`dist/assets/index-*.js`) | Separate `DoctorPanel` Chunk |
|---|---|---|
| Before `React.lazy` (eager import) | `176.34 kB` (`gzip: 56.95 kB`) | None (bundled in main chunk) |
| After `React.lazy` + `Suspense` | `180.74 kB` (`gzip: 58.36 kB`) | `DoctorPanel-De_NUBKS.js` (`0.43 kB`, `gzip: 0.28 kB`) |

`DoctorPanel` is split into its own chunk so patients who never visit `/doctor` do not download doctor-only code on initial load.

---

## Cache `MISS` / `HIT` Response-Time Evidence (Task 5)

Measure `GET /api/v1/doctors` in Postman (first call after startup/invalidation = `X-Cache: MISS`, subsequent calls within 60s = `X-Cache: HIT`) and record your observed times below:

| Request | Response Time |
|---|---|
| MISS 1 | `<Measure in Postman (ms)>` |
| MISS 2 | `<Measure in Postman (ms)>` |
| MISS 3 | `<Measure in Postman (ms)>` |
| Average MISS | `<Calculated average (ms)>` |
| HIT 1 | `<Measure in Postman (ms)>` |
| HIT 2 | `<Measure in Postman (ms)>` |
| HIT 3 | `<Measure in Postman (ms)>` |
| Average HIT | `<Calculated average (ms)>` |

**Interpretation:** Cache `HIT` responses are significantly faster than `MISS` responses because `node-cache` serves the doctor list directly from process RAM instead of querying MongoDB over the network.

---

## Scaling Analysis (Task 5)

Running three backend instances behind a load balancer breaks all three in-process mechanisms because each instance has isolated memory and is no longer truly stateless: `node-cache` leads to stale or inconsistent reads across instances (an invalidation on instance A leaves stale data on B and C), the in-process `EventEmitter` only notifies listeners inside the instance that handled the request (which can lose background jobs if that instance restarts), and the `findOne` slot-clash check has a race condition when two instances check and insert the same slot simultaneously. To keep the API stateless and horizontally scalable, replace `node-cache` with a shared distributed cache like **Redis**, replace the in-process `EventEmitter` with a persistent message broker/queue like **RabbitMQ / BullMQ (Redis)**, and enforce atomic slot uniqueness at the database layer using a **MongoDB partial unique compound index** on `{ doctorId: 1, date: 1, timeSlot: 1 }` (where `status !== 'cancelled'`) or a database transaction.

---

## Screenshots & Report Evidence Checklist

Capture and include these 8 screenshots in your final PDF report (`[RollNo]_SetB_Report.pdf`):
1. `MyAppointmentsPage` displaying `AppointmentCard`s, status badges, and both filters.
2. Postman showing `POST /api/v1/appointments` returning `201`.
3. Postman showing `409` for a double-booked slot.
4. `npm run build` output showing the separate `DoctorPanel` chunk.
5. Browser DevTools Network tab (Slow 3G) showing `DoctorPanel` chunk downloads only when `/doctor` is opened.
6. Postman response headers showing `X-Cache: MISS` then `X-Cache: HIT`.
7. Backend console output showing `[POST] [/api/v1/appointments] [201] [... ms]` logged before `[REMINDER] done`.
8. MongoDB Compass / Atlas showing a saved `Appointment` document.
