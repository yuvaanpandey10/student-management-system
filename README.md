# EduManage Student Management System

A React/Vite admin application backed by an Express API and MongoDB. Student and administrator endpoints are protected with JWT authentication; public administrator registration is disabled by default.

## Requirements

- Node.js 20.19+ or 22.12+ (required by the installed Vite 8 toolchain)
- npm
- MongoDB connection string (for example, a MongoDB Atlas cluster)

## Local development

Open two PowerShell terminals from the project root.

### Backend

```powershell
cd backend
npm ci
Copy-Item .env.example .env
```

Set `MONGODB_URI` and a private, randomly generated `JWT_SECRET` in `backend/.env`. Use a secret with at least 32 random bytes. The sample file keeps admin registration disabled.

```powershell
npm run dev
```

The API listens on `http://localhost:5000`. Check `GET /api/health` for service readiness. The server exits if MongoDB is not configured or cannot be reached.

### Create the first administrator

Registration is intentionally unavailable while `ADMIN_REGISTRATION_ENABLED=false`. For initial setup only, set it to `true`, restart the API, and submit one registration request:

```powershell
$body = @{
  name = "Administrator"
  email = "admin@example.com"
  password = "replace-with-a-unique-password-of-at-least-12-characters"
} | ConvertTo-Json

Invoke-RestMethod `
  -Uri "http://localhost:5000/api/auth/register" `
  -Method Post `
  -ContentType "application/json" `
  -Body $body
```

Immediately set `ADMIN_REGISTRATION_ENABLED=false` and restart the API. Do not leave public registration enabled or share the response token.

### Frontend

In another terminal:

```powershell
cd frontend
npm ci
Copy-Item .env.example .env
npm run dev
```

Open the Vite URL (normally `http://localhost:5173`) and sign in using the administrator account. `VITE_API_URL` points to the API base URL and is public configuration; never put database credentials or JWT secrets in frontend variables.

## Tests and production build

```powershell
cd backend
npm test
npm start
```

```powershell
cd frontend
npm run lint
npm run build
```

The frontend build is written to `frontend/dist`. Serve it from a static host configured to fall back to `index.html` for client-side routes. Run the API with `npm start` in a Node.js production environment after installing production dependencies (`npm ci --omit=dev`).

## Environment variables

Backend variables are documented in [`backend/.env.example`](backend/.env.example):

| Variable | Purpose |
| --- | --- |
| `PORT` | API listening port (defaults to `5000`) |
| `NODE_ENV` | Runtime environment |
| `CLIENT_URL` | Allowed frontend origin(s); comma-separated for multiple exact origins |
| `MONGODB_URI` | Private MongoDB connection string |
| `JWT_SECRET` | Private signing secret; use a high-entropy value of at least 32 random bytes |
| `JWT_EXPIRES_IN` | JWT lifetime (default: `15m`) |
| `ADMIN_REGISTRATION_ENABLED` | Must remain `false` except during controlled initial admin setup |

Frontend variables are documented in [`frontend/.env.example`](frontend/.env.example). They are embedded into the client build and must not contain secrets.

## API

All responses use JSON with a `success` boolean and a human-readable `message` where applicable. Successful payloads are nested under `data`.

| Method | Path | Access | Behavior |
| --- | --- | --- | --- |
| `POST` | `/api/auth/login` | Public, rate-limited | Sign in with `email` and `password`; returns `data.admin` and `data.token` |
| `POST` | `/api/auth/register` | Public, disabled by default, rate-limited | Create an admin only when explicitly enabled |
| `GET` | `/api/admin/profile` | Bearer token | Return the authenticated admin profile |
| `POST` | `/api/students` | Bearer token | Create a student |
| `GET` | `/api/students?page=1&limit=10&search=` | Bearer token | Search and paginate students |
| `GET` | `/api/students/:id` | Bearer token | Retrieve a student |
| `PATCH` | `/api/students/:id` | Bearer token | Update one or more student fields |
| `DELETE` | `/api/students/:id` | Bearer token | Delete a student |
| `GET` | `/api/health` | Public | API health check |

Send protected requests with `Authorization: Bearer <token>`. The students list returns `data.students` and `data.pagination` (`totalStudents`, `currentPage`, `totalPages`, `pageSize`). Search matches first name, last name, email, and admission number.

Student fields follow the database model: `admissionNumber` (required), `firstName` (required), `lastName` (required), `email`, `phone`, `dateOfBirth`, `gender` (`male`, `female`, `other`, `prefer_not_to_say`), `grade`, `address`, `guardianName`, `guardianPhone`, and `status` (`active`, `inactive`, `graduated`, `suspended`). The UI labels `grade` as “Class / grade”; the API field remains `grade`.

## Deployment and $0 budget

No services have been provisioned and no billing has been enabled. A possible no-cost setup is a static frontend free plan, a free MongoDB shared cluster (such as Atlas M0 where currently available), and a Node.js API host's free plan. Free-plan availability and terms depend on region/account and may change; quotas, sleeping/cold starts, storage, bandwidth, and availability limits can make these unsuitable for a production service. **$0 is not guaranteed by any third-party provider.** Verify current terms, disable paid upgrades/billing, and do not enter payment details if the budget must remain strictly zero.

For deployment, build the frontend with its public `VITE_API_URL` set to the HTTPS API URL. Set the API's `CLIENT_URL` to the exact HTTPS frontend origin, and configure MongoDB network access for the API host without exposing the database publicly if the provider supports private networking. Put `MONGODB_URI` and `JWT_SECRET` only in the backend host's secret-variable settings. Keep `ADMIN_REGISTRATION_ENABLED=false`, use HTTPS, and configure the static host's SPA fallback to `/index.html`. Do not deploy or create paid resources without explicit approval.
