# Blink admin dashboard

Admin dashboard for Blink, an existing app. The backend already exists; we build only the frontend (Next.js).

## Design
- Follow `design/blink-design.html` (approved design). Its names and figures are samples; never hardcode them.
- One menu replaces the two in that file: from 1024px wide a single sidebar (`src/components/Sidebar.js`) and no top header, below that the mobile header and menu (`src/components/MobileMenu.js`). Both use the list in `src/components/links.js`.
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

To change data, use `adminAction(method, path, body)` in the same file, only from a Server Action and never inside try/catch. `addUser` in `src/app/(dashboard)/users/actions.js` with `src/components/AddUser.js` and `AddUserForm.js` (its dialog) are the example to follow:
- The Server Action checks its input again, calls `adminAction`, and passes the result through `toOutcome(result, secret)` in `src/lib/adminResult.js`. That gives `{ success: true }` or `{ error }`, a sentence for the admin. `secret` is anything typed that must not come back in the backend's message, such as a password.
- Success is a 2xx reply whose `status` is `"SUCCESS"` or missing (an empty reply is fine). For 400, 409 and 422 we show the backend's `message` if it is short; otherwise we use our own wording.
- A timeout, a dropped connection, a 408, a 5xx or an unreadable reply may still have worked. Say "We couldn't confirm this. Check before trying again." and never retry automatically.
- In the browser, call the action through `runAction(action, ...args)` in `src/lib/runAction.js`. It handles a dropped connection (`offline: true`: don't refresh then) and a logout in another tab (`leaving: true`).
- In development only, a change that fails prints one terminal line starting `[admin change failed]` (`failureLine` in `src/lib/adminResult.js`): method, path without the user id, HTTP status, error kind, time taken and the backend's `message`, which is hidden if it contains the password or token. If the page says "We couldn't confirm this" and there is no such line, the browser never got an answer from our own server.
- Block double submits, then call `router.refresh()` after the reply, also after an error unless it is `offline`.

`GET /users` returns `{ status, users: [...] }`: everyone at once, no pages (confirmed by the owner). Fields of each user:
- Used: `_id`, `firstName`, `lastName`, `email`, `isSuspended` (true means suspended), `role` (see Changing a user).
- Not used: `defaultGeoLocation` and `currentGeoLocation` (`type`, `coordinates`), `rating` (`count`, `average`), `accountSettings` (`showOnlineStatus`, `pushNotifications`, `emailNotifications`, `isPrivateProfile`), `bankDetails` (`isVerified`), `tierUpgrade` (`status`, `documents`), `interests`, `profilePicture`, `phone`, `emailVerificationStatus`, `phoneVerificationStatus`, `resetPasswordCode`, `resetPasswordExpires`, `communities`, `savedListings`, `password`, `badge`, `blockedUsers`, `createdAt`, `__v`, and sometimes `blinkTag` and `bio`.

Changing a user (`src/components/UsersTable.js`, `setSuspended` and `deleteUser` in `src/app/(dashboard)/users/actions.js`):
- Only users whose `role` is exactly `"USER"` can be suspended or deleted (the owner's rule: admins may be in the list). The server checks this in a fresh `GET /users` before every change (`findChangeableUser` in `src/lib/userChecks.js`); the browser only hides the buttons.
- If that check fails, nothing is sent. If the user is gone, or the backend answers 404, say the user no longer exists.
- `PATCH /users/:userId/suspend` has no body and toggles, so send it only if the user isn't already in the state the admin asked for. Another admin could still change the user in the moment between the check and the request; only a backend change can fix that.
- `DELETE /users/:userId` has no body. The admin types the user's email to confirm, and the server compares it with the fresh one (`isSameEmail`). A user without an email can't be deleted here.
- Ask first with `src/components/ConfirmDialog.js`. It holds its own `<form>`, so never put it inside another one. It and Add user share `src/components/Dialog.js`.

`POST /users` takes `firstName`, `lastName`, `email`, `phone` and `password`, all strings. It also accepts `role`, which defaults to `"USER"`: never send it or show it in the form. `readNewUser` in `src/lib/newUser.js` checks the form and copies only those five fields.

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

`GET /support-tickets` returns `{ status, tickets: [...] }`. We show only how many there are (`src/components/SupportTickets.js`). The status values are `OPEN`, `IN_PROGRESS`, `RESOLVED` and `CLOSED` (confirmed by the owner).

`GET /settings` returns `{ status, settings }`:
- Used: `commissionRate` (a percentage: 5 means 5%), `minimumPayout`, `maintenanceMode`, `updatedAt`.
- Not used: `_id`, `__v`.

`PATCH /settings` takes `commissionRate` (number), `minimumPayout` (number) and `maintenanceMode` (boolean), all optional. `src/components/SettingsForm.js` sends only what changed, after showing old → new. Turning maintenance mode on also shows a warning and a red Save button; turning it off doesn't. `src/lib/settings.js` checks the values in the browser and again on the server: commission 0 to 100, payout 0 or more with at most 2 decimals (our own limits; the backend's are unknown). A setting the backend didn't send stays locked.

Every response's own `status` is `"SUCCESS"`. Amounts are in naira, not kobo (confirmed by the owner). Show money with at most 2 decimal places, and dates in Africa/Lagos time (helpers in `src/lib/format.js`).

The GET routes, Add user, Suspend, Delete and Save settings are connected. Ticket status and Create admin are still switched off. What the owner told us about them:
- `PATCH /support-tickets/:ticketId/status`: takes `{ status }`, which is `OPEN`, `IN_PROGRESS`, `RESOLVED` or `CLOSED`.

Responses contain private fields such as `password`. On the server, copy only the fields a screen needs into new objects; never pass a raw response to a Client Component.

In development only, Next.js's debugging data still sends the token and raw responses to the browser that opened the page. The production build does not (tested). So don't share dev-mode DevTools recordings, and don't host `next dev`. Don't set `reactDebugChannel: false`: it moves the same data into the HTML.

Not yet known. Ask; do not guess:
- The login error response, and exactly how long the token lasts. It is short-lived, so expect a 401 in the middle of a session.
- The request body of `POST /admins`.
- The success and error replies of the routes that change data, the password rules, the phone format, and whether deleting a user is permanent.
- Whether `GET /transactions` comes in pages. We saw only 3 items and no page fields. If it does, the Overview chart, "Recent transactions" and the Transactions page would be incomplete.
- The ticket's own fields: the list was empty.
- Any transaction status other than `PENDING`.

## Login protection
- `src/proxy.js` runs before every page. No `blink_admin_token` cookie (or an empty one) goes to `/login`; a GET for `/login` with the cookie goes to `/`. New pages are protected automatically.
- The cookie's name lives only in `src/lib/authCookie.js`. Import it; don't retype it.
- Logout is `signOut` in `src/app/login/actions.js`, used by `src/components/LogoutButton.js`. It only deletes this browser's cookie: we know of no backend logout route, so the token itself stays valid until the backend expires it.
- The cookie check is only the first gate. It proves a cookie exists, not that the token is valid: a fake or expired one passes. The backend must check the token on every request, and every Server Action must check for the cookie itself.
- If the cookie is already gone (logged out in another tab), a dashboard Server Action fails in the browser with a general error, not a redirect. `runAction` checks for this; `LogoutButton.js` uses it too.
- A 401 from the backend must delete the cookie BEFORE going to `/login`. Otherwise `/login` sees the old cookie, goes to `/`, gets another 401, and loops forever.
  - While a page is rendering, cookies can't be deleted, so `adminGet` redirects to `/session-ended` (`src/app/session-ended/route.js`), which deletes the cookie and goes to `/login`. It does the same if the cookie is missing. Never `<Link>` to that address.
  - In a Server Action: delete the cookie, then `redirect("/login")`. `adminAction` does this, also if the cookie is missing.
  - Only a 401 logs the admin out. Other errors don't.

## How to work
- One small piece at a time. Plan first, then wait for approval.
- Explain what you changed in simple terms; I am learning.
- Ask before deleting anything or calling an endpoint that changes data.
- After a change, run `npm test`, `npm run lint` and `npm run build`. `npm test` runs `src/lib/lib.test.mjs` with Node's own test runner: it covers the plain functions in `src/lib` that check input and read replies, and never calls the backend.
