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
