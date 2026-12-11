<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Project integration

- Treat `../backend/src/` as the source of truth for API contracts, validation and authorization.
- Keep backend credentials and tokens server-side; authenticated browser requests go through Next.js Route Handlers.
- Admin and customer login store `data.accessToken` and `data.refreshToken` in HttpOnly cookies. Refresh rotates tokens; the browser serializes refresh, logout, and authenticated requests with Web Locks across tabs, and does not refresh without them. The backend session expires seven days after login regardless of rotation. The backend's per-IP auth rate limit is shared by requests from the Next.js server. Logout revokes the refresh token but not an already-issued access JWT.
- Customer registration uses the public `POST /users` endpoint and sends only the backend's accepted profile fields; it must never accept or forward a caller-selected role. Customer login uses a separate proxy from admin login, and each proxy must verify the returned role and revoke any mismatched session. Both roles share the HttpOnly session cookies, so an existing session must be explicitly logged out before another login.
- `/api/auth/session` recognizes either authenticated role; the admin and customer layouts must each enforce their own role and use a role-appropriate session-recovery login path. `authenticatedFetch` accepts the expected login route for protected customer requests.
- The customer cart uses backend `GET/DELETE /cart`, `POST /cart/items`, and `PATCH/DELETE /cart/items/:productId`; quantities are 1–99, while prices and totals come from backend cart responses. Checkout previews use `POST /orders/preview` with only `fulfillmentType`, and order creation sends no client-calculated financial values.
- Backend product and category list reads are public for the storefront; detail reads and all writes remain protected. Public proxies must not use privileged credentials.
- The backend exposes authenticated `POST /orders/preview` for admins and customers; it accepts `fulfillmentType`, calculates item and financial totals from the authenticated cart, and does not mutate the cart. `POST /orders` recalculates totals and clears the cart.
- The admin dashboard derives its totals and five most recent orders from the backend's unpaginated order and product lists. In-progress means confirmed, preparing, or ready.
- Admin category CRUD uses `POST/PATCH/DELETE /categories`; preserve the backend's 409 response when products reference a category and confirm deletion in the UI.
- Admin pages opt out of Next instant-navigation validation because the shared layout checks the HttpOnly session and may redirect before a protected page can render; keep authorization in the server layout.
- Product edits and deletes use `/products/:id`; the backend returns 409 when a product is present in any cart. Keep shared create/edit field validation aligned with the backend constraints.
- Admin orders use `GET /orders`, `GET /orders/:id`, and `PATCH /orders/:id/status`; use `userId` as the available customer identifier and expose only backend-supported status transitions.
- Admin user consultation uses `GET /users` and `GET /users/:id`; both require backend authorization, and the returned user shape includes contact details and address but no creation timestamp or pagination metadata.
- Preserve the existing `features/` domain organization and use the installed Next.js documentation when implementing changes.
- Keep admin create flows on dedicated pages instead of embedding create forms in management lists; reset form state only after the operation succeeds and show success feedback for create/delete actions.
- Run `npm test`, `npm run lint`, and `npm run build` in the frontend when validating changes.
