# Blink admin dashboard

Admin dashboard for Blink, an existing app. The backend already exists; we build only the frontend (Next.js).

## Design
- Follow `design/blink-design.html` (approved design). Its names and figures are samples; never hardcode them.
- Primary color: #0066CC. Font: Plus Jakarta Sans. Logo: `public/blink-logo.png`.

## API
- Base URL: https://blink-be-6v0t.onrender.com (keep it in `.env.local`, not in the code)
- All admin routes are under `/api/v1/admin` and need an authenticated admin, except `/auth`.

| Method | Route | Purpose |
|---|---|---|
| POST | /auth | Log in |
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

Login: send JSON `{ "keyText": string, "passcode": string }`. Success is 200 with `status: "SUCCESS"`, `message` and `token`. The token is saved in the httpOnly cookie `blink_admin_token` (see `src/app/login/actions.js`). Never log the key, passcode or token, or send the token to browser code.

Every admin route except `/auth` needs the header `Authorization: Bearer <token>`.

For GET requests use `adminGet(path)` in `src/lib/adminApi.js` (server only). It adds the header and returns `{ data }`, or `{ error, status }` where error is `timeout`, `network`, `http` or `not-json`. Call it in a component inside `<Suspense>`, never inside try/catch. On an error show `LoadError`; while loading show `TableSkeleton`. `src/app/(dashboard)/users/page.js` is the example to follow.

`GET /users` returns `{ status, users: [...] }`: everyone at once, no pages (confirmed by the owner). Fields of each user:
- Used: `_id`, `firstName`, `lastName`, `email`, `isSuspended` (true means suspended).
- Not used: `defaultGeoLocation` and `currentGeoLocation` (`type`, `coordinates`), `rating` (`count`, `average`), `accountSettings` (`showOnlineStatus`, `pushNotifications`, `emailNotifications`, `isPrivateProfile`), `bankDetails` (`isVerified`), `tierUpgrade` (`status`, `documents`), `interests`, `profilePicture`, `phone`, `emailVerificationStatus`, `phoneVerificationStatus`, `resetPasswordCode`, `resetPasswordExpires`, `communities`, `savedListings`, `password`, `badge`, `role`, `blockedUsers`, `createdAt`, `__v`, and sometimes `blinkTag` and `bio`.

`GET /overview` returns `{ status, stats }`. All used, on the Overview cards:
- `stats.users`: `total`, `suspended`
- `stats.transactions`: `totalCount`, `totalVolume`, `totalCommission`
- `stats.listings`: `active`, `sold`
- `stats.reports`: `pending`

It has no daily figures, so the chart counts transactions per day from `GET /transactions`.

`GET /transactions` returns `{ status, transactions: [...] }`. Fields of each transaction:
- Used: `_id`, `paystackReference`, `listing.title`, `buyer` and `seller` (`firstName`, `lastName`), `amount`, `status`, `createdAt`.
- Not used: `buyer` and `seller` (`_id`, `email`), `listing` (`_id`, `price`), `platformFee`, `sellerEarnings`, `paymentMethod`, `__v`.
- `buyer`, `seller` or `listing` may be missing if it was deleted: show "—".
- Status values seen: `PENDING`. Colours are in `src/lib/transactions.js`; a status without one shows as plain text.

`GET /support-tickets` returns `{ status, tickets: [...] }`. We show only how many there are (`src/components/SupportTickets.js`).

`GET /settings` returns `{ status, settings }`:
- Used: `commissionRate` (a percentage: 5 means 5%), `minimumPayout`, `maintenanceMode`, `updatedAt`.
- Not used: `_id`, `__v`.

Every response's own `status` is `"SUCCESS"`. Amounts are in naira, not kobo (confirmed by the owner). Show money with at most 2 decimal places, and dates in Africa/Lagos time (helpers in `src/lib/format.js`).

Only GET routes are connected. Saving settings, ticket status, Add user, Create admin, Suspend and Delete are still switched off.

Responses contain private fields such as `password`. On the server, copy only the fields a screen needs into new objects; never pass a raw response to a Client Component.

In development only, Next.js's debugging data still sends the token and raw responses to the browser that opened the page. The production build does not (tested). So don't share dev-mode DevTools recordings, and don't host `next dev`. Don't set `reactDebugChannel: false`: it moves the same data into the HTML.

Not yet known. Ask; do not guess:
- The login error response, how long the token lasts, and the request bodies of the routes that change data.
- Whether `GET /transactions` comes in pages. We saw only 3 items and no page fields. If it does, the Overview chart, "Recent transactions" and the Transactions page would be incomplete.
- The fields of a support ticket and its status values: the list was empty.
- Any transaction status other than `PENDING`.

## Login protection
- `src/proxy.js` runs before every page. No `blink_admin_token` cookie (or an empty one) goes to `/login`; a GET for `/login` with the cookie goes to `/`. New pages are protected automatically.
- The cookie's name lives only in `src/lib/authCookie.js`. Import it; don't retype it.
- Logout is `signOut` in `src/app/login/actions.js`, used by `src/components/LogoutButton.js`. It only deletes this browser's cookie: we know of no backend logout route, so the token itself stays valid until the backend expires it.
- The cookie check is only the first gate. It proves a cookie exists, not that the token is valid: a fake or expired one passes. The backend must check the token on every request, and every Server Action must check for the cookie itself.
- If the cookie is already gone (logged out in another tab), a dashboard Server Action fails in the browser with a general error, not a redirect. `LogoutButton.js` shows how to check for this.
- A 401 from the backend must delete the cookie BEFORE going to `/login`. Otherwise `/login` sees the old cookie, goes to `/`, gets another 401, and loops forever.
  - While a page is rendering, cookies can't be deleted, so `adminGet` redirects to `/session-ended` (`src/app/session-ended/route.js`), which deletes the cookie and goes to `/login`. It does the same if the cookie is missing. Never `<Link>` to that address.
  - In a Server Action: delete the cookie, then `redirect("/login")`.
  - Only a 401 logs the admin out. Other errors don't.

## How to work
- One small piece at a time. Plan first, then wait for approval.
- Explain what you changed in simple terms; I am learning.
- Ask before deleting anything or calling an endpoint that changes data.
