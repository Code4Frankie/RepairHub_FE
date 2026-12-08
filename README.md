# RepairHub: Frontend (React + Vite + Tailwind)

Customer app for the RepairHub backend (`repairHub-backend`, API base `.../api/v1`).
This version is adapted to that backend: its endpoints, fields (camelCase, `id`, uppercase statuses)
and `{ success, data | error }` response shape.

## Setup

```bash
npm install
cp .env.example .env   # set VITE_API_BASE_URL, INCLUDING /api/v1
npm run dev            # http://localhost:5173
```

Live backend: `https://repairhub-backend-production-f8d0ba67.up.railway.app/api/v1`.
On Vercel, set `VITE_API_BASE_URL` to that, then redeploy. The site's address must be listed in
`CORS_ORIGINS` on the backend (Railway).

## What works (matched to the backend)

| Screen | Route | Backend calls |
|---|---|---|
| Register / Login | `/register`, `/login` | `POST /auth/register`, `POST /auth/login` |
| Home | `/home` | `GET /categories` |
| New request | `/request-new` | `GET /categories`, `GET /service-areas`, `POST /requests` |
| My requests | `/requests` | `GET /requests` |
| Request detail, quotes | `/request/:id` | `GET /requests/:id`, `GET /requests/:id/quotes`, `POST /quotes/:id/accept`, `POST /requests/:id/cancel`, `POST /requests/:id/reject-quotes` |
| My jobs | `/jobs` | `GET /jobs` |
| Job tracking | `/job/:id` | `GET /jobs/:id`, `POST /jobs/:id/cancel` |
| Profile | `/profile` | none (shows the signed-in user, log out) |
| Technician inbox | `/tech` | `GET /technicians/requests` |
| Technician request, send quote | `/tech/request/:id` | `GET /technicians/requests/:id`, `POST /requests/:id/quotes`, `GET /requests/:id/quotes`, `POST /quotes/:id/withdraw` |
| Technician job actions | `/job/:id` | `POST /jobs/:id/status`, `POST /jobs/:id/updates`, `POST /jobs/:id/complete`, `POST /jobs/:id/cancel` |

| Change requests | `/job/:id` | `GET/POST /jobs/:id/changes`, `POST /jobs/:id/changes/:changeId/decision` |
| Notifications | `/notifications` | `GET /notifications`, `POST /notifications/:id/read`, `POST /notifications/read-all` |
| Warranty claims | `/claims`, `/claim/:id`, raise from `/job/:id` | `POST /jobs/:id/claims`, `GET /claims`, `GET /claims/:id`, `POST /claims/:id/respond`, `POST /claims/:id/resolve` |
| Forgot / reset password | `/forgot-password`, `/reset-password` | `POST /auth/password-reset/request`, `POST /auth/password-reset/confirm` |
| Technician profile | `/tech/profile` | `GET/POST/PATCH /technicians/profile` |

Customers and technicians sign in on the same login screen and land on their own home. New sign-ups are
customers. Technician accounts must be created and approved first (the seeded demo technicians are already
approved, for example `phones-tablets-tech1@repairhub.test`).

## Not in this version

These screens were removed because the backend has no matching endpoints, or the endpoint details were not confirmed:

- Technician search and technician profile pages (the API has no public technician listing)
- Paystack, wallet and payment screens (the technician records payment on completion)
- Appointment booking (the date is chosen when accepting a quote)
- Reviews (not built on the backend)
- Notifications, warranty claims, job change approval, send-back, photo upload on requests, profile editing

## Things to confirm with the backend

- `SERVICE_MODES` in `src/lib/format.js` lists only `DROP_OFF`. Add other values from the database enum.
- The quote card shows the technician name if the API sends `technician.fullName` or `technicianName`.
- Accepting a quote sends `{ scheduledAt }` (ISO time).

## Structure

```
src/
├── main.jsx, App.jsx       entry and route table
├── lib/api.js              fetch wrapper: adds the Bearer token, unwraps { data, meta }, reads error.message / error.details
├── lib/AuthContext.jsx     session state and <ProtectedRoute> (customers only)
├── lib/format.js           formatters and status maps (backend enums)
├── components/             Shell, Field, ui
└── pages/                  one file per screen
```

Design tokens are interim placeholders (see `tailwind.config.js` and `src/index.css`).

## Build

```bash
npm run build    # outputs to dist/
npm run preview
```
