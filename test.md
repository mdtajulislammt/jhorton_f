# Owtlet (jhorton777) — Test Log

> Prottek test er result ekhane likha thakbe: ki test kora holo, pass/fail, evidence (error/output), date-time.
> Note: VM copy te run kora test gula "copied-code results" — Mac er real DB/env na. Code same, tai result near-identical howar kotha, kintu Mac-local data test Tajul ke nije run korte hobe.

---

## 2026-11-26 — Code check (Mac folder read, no test run)

| # | Ki check kora holo | Result | Evidence |
|---|---|---|---|
| C1 | AdminGuard admin API te ache kina | PASS (code) | `development/backend/src/common/guards/admin.guard.ts` + `@UseGuards(AdminGuard)` in `src/modules/admin/admin.controller.ts` (login `@PublicAdmin()` only) |
| C2 | Shopper token verification (orders + checkout) | PASS (code) | Token verified to shopperId in both controllers |
| C3 | Single-vendor preview, DEEP_LINK e unmapped item allowed | PASS (code) | `src/server/distribution/preview.ts` |
| C4 | Manual items list UI (order page) | PASS (code) | `ManualItemsList.tsx` (modified 22 Nov) |
| C5 | HandoffButton redirect + platform badge, Leafly text nai | PASS (code) | `HandoffButton.tsx` (modified 22 Nov), `/api/checkout/handoff/redirect` |
| C6 | Nginx geolocation + /api proxy + owtlet.live 301 | PASS (code) | `infrastructure/nginx/nginx.conf` |
| C7 | Woo sync deactivation guard | PASS (code) | Sync service guarded on fetch errors |
| C8 | Production secret fail-closed | PASS (code) | Admin crypto + Woo sync throw in production when env missing |
| C9 | Seed: 10 real dispensaries | PASS (code) | `prisma/seed.ts` — all DEEP_LINK / OTHER, hours + coverage ZIPs |
| C10 | Seed: real products + vendor mappings | FAIL (blocked on client) | Only 5 demo products, 0 vendor mappings — auto cart-fill hobe na, deep-link path kaj korbe |
| C11 | Backend dist fresh kina | FAIL (then fixed) | 26 Nov check e dist chilo 21 Nov er (stale); 26 Nov bikal e rebuild hoise |
| C12 | Backend `.env.example` | FAIL (then fixed) | 26 Nov check e chilo na; 26 Nov bikal e banano hoise (backend + root) |
| C13 | Terrific bridge live test | NOT TESTED | Code ache, real Terrific account diye test hoy nai |

## 2026-11-26 ~15:37–15:43 Dhaka — Claude run verification (Muse check koreche)

| # | Ki check kora holo | Result | Evidence |
|---|---|---|---|
| V1 | `.env.example` (backend + root) | PASS | Dui tai ache, placeholder value, per-var comment, real secret nai |
| V2 | Seed hardcoded webhook secret | PASS | `whsec_` count = 0; generated secret use hoy |
| V3 | Seed admin password fallback | PASS | Production e `SEED_ADMIN_PASSWORD` na dile seed fail kore; dev e warning |
| V4 | Crypto fail-closed test file | PASS (file exists) | `src/__tests__/crypto-fail-closed.test.ts` — admin/age/shopper 3 tai cover kore; run result pending (VM test run) |
| V5 | Checkout E2E test file | FAIL → FIXED | Test e `prisma.storeInventory` + `priceMode` chilo, schema te nai (`Inventory`, `stockQty`, `owtletPrice`). Muse 26 Nov fix koreche: `prisma.inventory`, `stockQty: { gt: 5 }`, `owtletPrice: { not: null }`. Test run pending (needs TEST_DATABASE_URL) |
| V6 | Admin UI: Woo sync + mapping CSV import | PASS (code, 21 Nov) | Products page e sync button (dry-run + report), mappings page e CSV import, dispensaries page e platform/health |
| V7 | CI workflow | PASS (file exists) | `.github/workflows/deploy.yml` (169 line) |
| V8 | Docs (planning/task.md) | FIXED 26 Nov | Muse Nov 20 scope onujayi update koreche (single-vendor, Leafly out, blocked list) |

## Pending — VM test run (copied code)

- Backend: `pnpm install` → `prisma generate` → `tsc` → `pnpm test` → `pnpm run build`
- Frontend: `pnpm install` → `tsc` → `pnpm test` → `pnpm run build`
- Docker: VM e Docker nai — compose YAML validate only; image build Mac/VPS e korte hobe
- E2E integration test: `TEST_DATABASE_URL` lagbe (seeded Postgres) — na thakle test skip hobe, seta ekhane likha thakbe

## 2026-11-26 ~15:50–15:57 Dhaka — VM test run results (copied code, 283 files, 0 copy fail)

| # | Command | Result | Evidence |
|---|---|---|---|
| T1 | Backend `pnpm install` | PASS | pnpm 10.34.9, Node v24.22.1 (VM network e Prisma binary mirror lagse — code issue na; repo te pnpm 10 lagbe, pnpm 9 e `allowBuilds` syntax fail kore) |
| T2 | Backend `prisma generate` | PASS | Prisma Client v5.22.0 generated (dummy DATABASE_URL) |
| T3 | Backend `pnpm run tsc` | PASS | No errors (note: tsconfig `src/__tests__` exclude kore, test file typecheck hoy nai ei command e) |
| T4 | Backend `pnpm test` | PASS | Test Files 21 passed, 1 skipped (22); Tests **181 passed, 4 skipped (185)** |
| T5 | Backend `pnpm run build` | PASS | `nest build` succeeded, `dist/main.js` produced |
| T6 | Checkout E2E integration test | SKIPPED | `TEST_DATABASE_URL` (migrated + seeded Postgres) VM e nai, `describe.runIf` diye 4 ta test skip. Fake pass na. E2E fix verify hoise: file e ekhon `prisma.inventory.findFirst`, purano `storeInventory`/`priceMode` 0 occurrence |
| T7 | Frontend `pnpm install` | PASS | — |
| T8 | Frontend `pnpm run tsc` | PASS | No errors |
| T9 | Frontend `pnpm test` | PASS | Test Files 11 passed (11); Tests **87 passed (87)** — terrific-bridge 9, terrific-embed 8, handoff-button 6, checkout 11 shoho |
| T10 | Frontend `pnpm run build` | PASS | Next.js build succeeded, sob route emitted (admin, cart, checkout, live, order, shop), warning nai |
| T11 | Docker compose YAML | PASS | `yaml.safe_load` valid; services: postgres, redis, backend, web, nginx, certbot |
| T12 | Docker image build | NOT RUN | VM e Docker nai — Dockerfile.backend/frontend build Mac/VPS e verify korte hobe |

**Summary:** Copied code e ja ja run kora gese sob green — backend 181/185 test pass (4 skip), frontend 87/87 pass, duita build ei pass. Unverified sudhu 2 ta: (1) checkout E2E real DB diye kokhono run hoy nai, (2) Docker image build. Unit test / typecheck / build layer e kichu broken nai.

## 2026-11-26 ~16:12–16:29 Dhaka — npm switch + real DB E2E (Tajul er instruction e)

| # | Ki kora holo | Result | Evidence |
|---|---|---|---|
| N1 | Backend `npm install` (pnpm lock/workspace fele) | PASS | 480 pkgs, `package-lock.json` 262,890 bytes |
| N2 | Backend `prisma generate` + `npm run tsc` + `npm run build` | PASS | Prisma Client v5.22.0, no type errors, `dist/main.js` produced |
| N3 | Backend `npm test` | PASS | 181 passed, 4 skipped (185) — pnpm gate er soman |
| N4 | Frontend `npm install` | PASS | 503 pkgs, `package-lock.json` 325,678 bytes |
| N5 | Frontend `npm run tsc` + `npm test` + `npm run build` | PASS | 87/87 tests, `.next/BUILD_ID` produced |
| N6 | Mac e npm switch apply | DONE | Duita `package-lock.json` Mac e bosano hoise (262,890 + 325,678 bytes verified); backend+frontend er `pnpm-lock.yaml` ar `pnpm-workspace.yaml` Trash e pathano hoise (4 file, recoverable) |
| D1 | Postgres 16 setup (VM) | PASS | DB `owtlet_test` create, connection verified |
| D2 | `prisma migrate deploy` | PASS | 23 tables created |
| D3 | `prisma:seed` | PASS | 10 dispensaries + hours, brands, 5 products, inventory sob store e, live show, demo shopper |
| D4 | E2E first run (real DB) | 1 PASS / 3 FAIL | CART_EXPIRED pass; baki 3 fail — test bug: `createOrder` return e id nested (`.order.orderId`), test vul jaygay khujchilo. App code thik chilo (cart→preview→order real DB te kaj korse) |
| D5 | E2E fix + re-run | **PASS 4/4** | Muse test er 3 jaygay `.order?.orderId` fix koreche; re-run: happy path (preview→order→handoff→UTM→manual lines), wrong token reject, empty allowedHosts fail-closed, CART_EXPIRED — sob pass |

**Summary:** npm switch complete (Mac shoho), real DB diye E2E 4/4 pass. Testing link er age baki sudhu: Docker image build verify (VM e Docker nai) ar staging deploy. Client inputs (product list, per-dispensary product ID, WP access/API) ekhono baki — deep-link path diye demo hobe, auto cart-fill hobe na.

**Mac e Tajul ke ekbar run korte hobe:** duita app ei `rm -rf node_modules && npm install`, tarpor `npm run build` — pnpm er node_modules ekhon npm er sathe milbe na.

## 2026-11-26 ~16:46–16:55 Dhaka — Frontend-only design demo mode (age gate fix)

Tajul client ke sudhu frontend pathabe design demo hisebe. Backend deploy nai bole age gate e "Verification failed" ashto (POST /api/age-verify backend e rewrite hoy, backend nai). Fix: env-gated demo mode.

| # | Ki kora holo | Result | Evidence |
|---|---|---|---|
| M1 | New `src/app/api/age-verify/route.ts` | DONE | `NEXT_PUBLIC_DEMO_MODE=true` hole locally `owt_age` cookie sign kore (backend er same token format); off hole backend e proxy kore — production behavior unchanged |
| M2 | `src/lib/session.ts` demo support | DONE | `DEMO_MODE` export, `signAgeToken()` add, production e secret na thakle demo fallback (sudhu demo mode e) — sob jaygay `TODO-DEMO` comment |
| M3 | Frontend `npm run tsc` + `npm test` (demo on) | PASS | 87/87 tests |
| M4 | Production build (demo on) + live curl test | PASS | Cookie chara `/` → 307 age-gate; POST 21+ → 200 + cookie set; cookie shoho `/` → 200; under-21 → 403; status check → verified:true |
| M5 | Mac e apply | DONE | session.ts 8,955 bytes, route.ts 3,845 bytes — VM er sathe byte-size match |

**Demo deploy korte:** frontend env e `NEXT_PUBLIC_DEMO_MODE=true` set korte hobe. Catalog/cart/checkout backend chara real data dekhabe na — design demo hisebe page gula render hobe (empty/error state), age gate pass hobe.

### ⚠️ Demo mode revert — backend deploy hole MUST korte hobe
1. `NEXT_PUBLIC_DEMO_MODE=false` (ba env theke remove) — na hole age gate backend er bodle local sign korbe.
2. Real `AGE_COOKIE_SECRET`, `ADMIN_SESSION_SECRET`, `SHOPPER_SESSION_SECRET` set korte hobe (frontend + backend same value).
3. Chaile `src/app/api/age-verify/route.ts` delete kore dewa jay — tokhon next.config rewrite diye backend ei jabe.
4. Code e `TODO-DEMO` search dile sob demo jayga pawa jabe.

## 2026-11-28 ~10:05–10:55 Dhaka — Live page-by-page test (real backend, demo mode OFF)

**Env:** backend NestJS on :4000 (`node dist/main.js`, later `npm run start:dev`), frontend `next dev` on :3000, Postgres 16 local. Browser: Chromium (Playwright) at desktop 1366×900 and mobile iPhone 13 (390px). Every page: HTTP status, console errors/page errors/failed requests, horizontal overflow, every internal link requested (4xx/5xx = fail), every visible button checked for a real handler (React props). `NEXT_PUBLIC_DEMO_MODE=false` for the run, restored to `true` afterwards.

### Setup & gate

| # | Step | Result | Evidence / note |
|---|---|---|---|
| S1 | `rm -rf node_modules && npm install` (both apps) | PASS after fix | npm 11.19 blocks install scripts by default → Prisma engines, argon2 native build, esbuild binary not installed. Fixed with `npm install-scripts approve` (adds `allowScripts` to both `package.json`; `@nestjs/core` opencollective denied) + `npm rebuild` → argon2 + Prisma load. See F1 |
| S2 | Frontend `.env.local` demo mode off | DONE | `NEXT_PUBLIC_DEMO_MODE=false` during test → restored to `true` at the end |
| S3 | Backend `.env` from `.env.example` | DONE | Dev secrets generated locally (not printed). Cookie secrets set **equal to frontend `.env`** — middleware verifies with frontend secrets, so they must match (otherwise age gate loops). See F2 |
| S4 | DB | DONE | Existing `owtlet` DB had 3 stale dispensaries from the Nov 15 seed (13 total). Used a fresh `owtlet_livetest` DB instead (nothing deleted): `migrate deploy` + `prisma:seed` → 10 dispensaries, 5 products, inventory, live show, demo shopper, admin. **Backend `.env` now points at `owtlet_livetest`** |
| S5 | Gate (start of run) | PASS | Backend tsc clean, **181 passed + 4 skipped**, build OK. Frontend tsc clean, **87/87**, build OK |
| S6 | Health | PASS | `GET /api/health` → `ok`, database `healthy` (direct + via :3000 rewrite); `/` without cookie → 307 `/age-gate` |
| S7 | Gate (end of run, after all fixes) | PASS | Backend tsc clean, **185 passed + 4 skipped** (+4 new brand-scope tests), build OK. Frontend tsc clean, **87/87**, build OK |

### Page results

| Page | Result | Evidence | Fix applied + re-test |
|---|---|---|---|
| 1 `/age-gate` | PASS | No cookie `/` → `/age-gate?next=%2F`; "I'm 21 or Older" → backend sets HttpOnly `owt_age` → redirect to `next`; "I'm Under 21" → "21+ Restricted Access" exit screen, no cookie (backend 403 is by design) | — |
| 2 `/` home | PASS (after fix) | Hero, show lineup, categories, video reel render from API. Was: `GET /api/cart` **500** on every page; seed image paths 404 | F3 (cart 500), F4 (seed images) → re-test 0 console errors |
| 3 `/shop` | PASS | 6 cards (5 seed + 1 admin-created), prices shown; brand filter → `?brand=gotham-select` 2 cards; remove-chip → back to 6; mobile filter drawer works | — |
| 4 `/shop/[category]` | PASS | All 5 categories 200; concentrates shows only concentrate products; unknown category → 404 | — |
| 5 `/product/[slug]` | PASS (after fix) | Price, store list, Select Store, qty stepper, Add to Cart → drawer. Was: selected store not sent to cart → cart repriced per-store items at cheapest store (legacy data: page $60, cart $58) | F5 → cart line keeps chosen store (`preferredDispensaryId` = QUBE verified) |
| 6 `/cart` | PASS | Items, +/− qty (2→3→2), remove line, subtotal, "Cart held for inactivity 29:58" countdown, "Choose Dispensary & Checkout" → `/checkout` | — |
| 7 `/checkout` | PASS (after fixes) | Guest checkout (no login), nearest open store preselected (QUBE 0.6 mi), 10 stores in switcher, switched to Nicklz, delivery/pickup toggle shows/hides address form, place order. Was: **"No dispensaries found"** (never-checked stores filtered out); brand restriction missing; handoff errors shown with no message; guest 401 console noise | F6, F11, F10, F13 → re-tested desktop + mobile |
| 8 `/order/[id]` | PASS (after fix) | Summary, "Copy list" puts manual items on clipboard (`… × 2 (1g) [SKU: HVB-CONC-BAD-1G]`), "Continue to Nicklz" → 302 `https://nicklzny.com/?ref=…&order=OWT-…&utm_source=owtlet&utm_medium=handoff&utm_campaign=<orderId>&utm_content=<orderNumber>`. Was: fake id showed "Order Placed!" | F8 → fake id 404; other-session order shows "We can't show this order here" + Sign In |
| 9 `/live` | PASS | 3 show links, embed area present, card click opens show | Terrific iframe itself blocked by Terrific's CSP `frame-ancestors` for localhost (external config, out of scope) |
| 10 `/live/[showId]` | PASS (after fix) | LIVE + SCHEDULED pages render, embed area, "Pinned in this show (3)". Was: pinned add used `source=catalog`, no `liveShowId` → show hold not applied; unknown id rendered the list instead of 404 | F9 (attribution) → cart `src=terrific_live`, hold `LIVE_SHOW` until show end+30; F7 → unknown id 404 |
| 11 `/videos`, `/videos/[id]` | PASS (after fix) | 2 replays listed, "Tap to Cart · $50.00" → cart `src=terrific_video`. Unknown id → 404 (was 200 empty player) | F7 |
| 12 `/brands`, `/brands/[slug]` | PASS (after fixes) | 2 brand cards, storefronts with products + 10 partner stores; add → `src=brand_storefront brand=gotham-select`. Was: unknown slug **500**; brand-restricted checkout not enforced | F7 → 404; F11 → with Gotham limited to QUBE+Herbwell, checkout shows only those 2; forcing Nicklz via API → 422 `STORE_NOT_ELIGIBLE`; brand restored to all 10 |
| 13 `/account/register` | PASS | New account → `/account`, `owt_shopper` set | — |
| 14 `/account/login` | PASS (after fix) | Correct password → `/account`. Was: **wrong password showed "Welcome back!" toast** (API returned 200 for errors) | F12 → "Invalid email address or password" |
| 15 `/account` | PASS (after fixes) | Profile save (phone persisted), saved address create, Order History empty state, Log Out. Was: default store picker showed 0 stores and was mouse-only | F14 → 10 stores, keyboard Enter selects, default saved |
| 16 `/account/reset` | PASS (up to email) | Request → "reset link" message. **SMTP not configured** → link logged to backend console (by design); used it: new password set, login with new password works, reused token → 400 `INVALID_RESET_TOKEN` | Real email delivery needs SMTP credentials |
| 17 `/admin/login` | PASS | `/admin` without cookie → `/admin/login?redirect=%2Fadmin`; wrong password → "Invalid administrative credentials"; seeded admin → `/admin`, `owt_admin` set | — |
| 18 `/admin` | PASS | Counts: 5 products, 10 dispensaries, 2 brands, 0→N orders; module cards link correctly | — |
| 19 `/admin/products` | PASS (after fix) | List, create "Gelato Cake Live Resin 1g" (5→6 rows), edit price 55→52, "Sync from WooCommerce" + dry-run toggle present (not clicked). Was: page called public `/api/products` → **451** → category/strain dropdowns empty | F15 → new `GET /api/admin/taxonomy`; dropdown shows all 5 categories |
| 20 `/admin/mappings` | PASS | Store tabs, CSV upload: imported 50 rows marked `TEST-…` into the test DB (QUBE shows 5), unmapped SKU warning shows the new product | Test mappings live only in `owtlet_livetest` |
| 21 `/admin/dispensaries` | PASS | 10 cards; edit shows platform, cartBaseUrl, allowedHosts; saving empty allowedHosts is blocked ("cartBaseUrl host must be listed in allowedHosts"); Run Health Check → 200, all 10 reachable, `MAPPING_GAPS` (new product unmapped), "Last checked" updates | — |
| 22 `/admin/inventory` | PASS | Stock 35→42, Save Inventory (1), persisted after reload | — |
| 23 `/admin/orders` | PASS | Order cards, search by `OWT-…` (1 hit), status filter, Details, Confirm override → order + sub-order `CONFIRMED` | — |
| 24 `/admin/brands` | PASS | Create "Catskill Craft Collective" with 2 stores, edit description, store assignment edit | — |
| 25 `/admin/live-shows` | PASS | Schedule show → Go Live Now → End Live Stream → status `REPLAY`, `endedAt` set | — |

**Mobile (390px):** every storefront, account, and admin page above re-run on mobile: no horizontal overflow, no broken links, flows identical (mobile filter drawer, admin "Open navigation" menu).

### Full flow & negative checks

| Check | Result | Evidence |
|---|---|---|
| Age gate → shop → product → add → cart → checkout (store switched once) → place order → order page → handoff | PASS desktop + mobile | Deep link to the switched store (Nicklz) with all 4 UTM params + `ref` + `order` |
| Wrong shopper token rejected | PASS | Tampered `owt_shopper` → middleware redirects to login and clears cookie; forged cookie on API → 401 |
| Empty allowedHosts fails closed | PASS | UI blocks saving it; simulated in test DB → handoff → `/checkout?handoffError=HOST_NOT_ALLOWED`, browser never left Owtlet, banner shown; restored |
| Second handoff after completed one | PASS (after F10) | Cart cookie rotates by design (`CLEAR_CART_AFTER_HANDOFF`) → `FORBIDDEN` → explanatory banner instead of silent empty checkout |
| Dead buttons / broken links (all pages) | PASS | 0 broken internal links; flagged "dead" buttons were all `<Button>` inside `<Link>` (navigate) or the Terrific-injected LIVE button |

### Fix log

| # | Page/step | Error | Root cause | File(s) | Re-test |
|---|---|---|---|---|---|
| F1 | Setup | Fresh `npm install` leaves Prisma/argon2/esbuild unusable | npm 11 blocks install scripts unless allow-listed | `backend/package.json`, `frontend/package.json` (`allowScripts`) | argon2 + Prisma load, all gates pass |
| F2 | Setup | Age gate would loop | Backend signs cookies with its `.env`, frontend middleware verifies with frontend `.env` | backend `.env` (local, not committed) | 21+ → cookie accepted |
| F3 | All pages | `GET /api/cart` 500 "reading 'randomBytes'" (also order numbers, handoff signing, reset tokens, mailer) | `import crypto from 'crypto'` without `esModuleInterop` compiles to `crypto_1.default` = undefined at runtime; vitest hides it | 6 files `import * as crypto`, `mailer.ts` `import * as nodemailer` | Cart 200; `dist` has no `_1.default` reads |
| F4 | Home/shop/brands | 404 product/show images; `/brands/*.svg` 500 | Seed pointed to files that don't exist | `prisma/seed.ts` → existing `/brand/photos/*` (licensed, CREDITS.md), brand logos `null` (initials fallback) | 0 image errors |
| F5 | Product | Cart ignored the store picked on the product page | Buy box never sent `preferredDispensaryId` | `product-purchase.tsx`, `useCart.ts` | Cart line stores chosen store |
| F6 | Checkout | "No dispensaries found" | `healthStatus: { not: 'UNREACHABLE' }` → SQL `<>` drops NULL (never checked) rows | `server/cart/vendors.ts` | 10 stores, nearest preselected |
| F7 | Brands/live/videos | Unknown slug/id → 500 (brand) or 200 with wrong page | Controllers returned error body with HTTP 200 | `brands.controller.ts`, `live-shows.controller.ts` → `HttpException 404` | 404 |
| F8 | Order | Fake id showed "Order Placed!" | Page swallowed every fetch error | `app/order/[id]/page.tsx` (404 → notFound, 403 → access-denied state) | 404 / sign-in state |
| F9 | Live show | Show hold not applied for pinned adds | `ProductCard` hard-coded `source: 'catalog'` | `product-card.tsx` (`source`/`liveShowId` props), `live/[showId]/page.tsx` | `LIVE_SHOW` hold |
| F10 | Checkout | Failed handoff landed on empty checkout with no message | `handoffError` param never read | `app/checkout/page.tsx` banner (FORBIDDEN / NOT_FOUND / HOST_NOT_ALLOWED / PROVIDER_CONFIGURATION_ERROR / default) | Banners verified |
| F11 | Brand checkout | Brand-storefront lines could go to any store (AC-BRD-02 regression; allocator removed in refactor) | New single-store flow never checked `BrandDispensary` | New `server/cart/brand-scope.ts`; `vendors.ts` (filter + stale selection reset + 422 on set), `distribution/preview.ts` (order path), `cart.controller.ts` (422); 4 new tests in `cart-vendors.test.ts` | Live: 2 of 10 stores shown, API force → 422 |
| F12 | Account | Wrong password → "Welcome back!"; all account errors HTTP 200 | Controller returned `{success:false}` bodies (wrapped as 200); frontend checks `res.ok` | `account.controller.ts` (all errors → real status via `ShopperAccountError.status`) | 401/400/409/429 correct; reset reuse 400 |
| F13 | Checkout (guest) | 401 console errors after F12 | Guest "who am I" check is not an error | `account.controller.ts` (no cookie → `data: null`; invalid cookie still 401), `useShopperAccount.ts` + `CheckoutView.tsx` (addresses only when signed in) | 0 console errors |
| F14 | Account | Default store picker empty; not keyboard-usable | Read `data.items`, API returns `data.dispensaries`; clickable `<div>` | `DefaultStorePicker.tsx` | 10 stores, Enter selects |
| F15 | Admin products | Category/strain dropdowns empty (451) | Admin page used age-gated public catalog API | `admin.controller.ts` + `products-service.ts` (`GET /api/admin/taxonomy`), `admin/products/page.tsx` | 5 categories listed |

### Summary

- **Pages tested:** 25/25 (plus full flow and 5 negative checks), desktop + mobile. **25 PASS, 0 FAIL** at the end; 10 pages needed a fix first (2, 5, 7, 8, 10, 11, 12, 14, 15, 19).
- **Fixes:** 15 (F1–F15) — 3 setup/config, 12 code. Gate after fixes: backend 185 passed + 4 skipped, frontend 87/87, both builds OK.
- **Not fixed (needs client input or external access):**
  - Password reset email delivery — no SMTP credentials (flow verified via console-logged link).
  - Real vendor product IDs — checkout needs mappings; the 50 `TEST-…` mappings exist only in `owtlet_livetest`. Real deep-link cart fill needs per-dispensary IDs from the client.
  - Terrific video does not play on localhost — Terrific's `frame-ancestors` CSP only allows their listed domains (owtlet.com etc.); needs real account/domain.
  - WooCommerce sync not run (no API key); WordPress connector out of scope.
- **Notes for later (not bugs blocking this test):** WooCommerce sync dry-run toggle defaults to OFF (consider defaulting ON); admin form labels are not linked to inputs (`htmlFor`); several `<Link><Button>` nestings (invalid HTML, still work); untracked pnpm files still present in both apps (left untouched).
- **State left behind:** servers stopped; backend `.env` → `owtlet_livetest`; frontend demo mode back to `true` (see "Demo mode revert" above); no git commits made.
