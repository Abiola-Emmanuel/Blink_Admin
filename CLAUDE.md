# Blink admin dashboard

Admin dashboard for Blink, an existing app. The backend already exists; we build only the frontend (Next.js).

## Design
- Follow `design/blink-design.html` (approved design). Its names and figures are samples; never hardcode them.
- Primary color: #0066CC. Font: Plus Jakarta Sans. Logo: `public/blink-logo.png`.

## API
- Base URL: https://blink-be-6v0t.onrender.com (keep it in `.env.local`, not in the code)
- All admin routes are under `/api/v1/admin` and need an authenticated admin.

| Method | Route | Purpose |
|---|---|---|
| GET | /overview | Platform analytics |
| GET | /users | List users |
| POST | /users | Create user |
| DELETE | /users/:userId | Delete user |
| PATCH | /users/:userId/suspend | Ban or unban user |
| POST | /admins | Create admin |
| GET | /transactions | List transactions |
| GET | /support-tickets | List tickets |
| PATCH | /support-tickets/:ticketId/status | Update ticket status |
| GET | /settings | Get platform settings |
| PATCH | /settings | Update platform settings |

Not yet known: the login route, how the token is sent, request bodies and response shapes. Ask; do not guess.

## How to work
- One small piece at a time. Plan first, then wait for approval.
- Explain what you changed in simple terms; I am learning.
- Ask before deleting anything or calling an endpoint that changes data.
