# Avengers Task Board

> **Statuses**: `BACKLOG` | `READY` | `IN_PROGRESS` | `BLOCKED` | `IN_REVIEW` | `FAILED` | `DONE` | `CANCELLED`  
> **Priorities**: `P0` (Critical) | `P1` (High) | `P2` (Normal) | `P3` (Low)  
> **Rule**: A task is `READY` only when all dependencies are `DONE`. A task is `DONE` only when acceptance criteria are met and Thanos has verified the actual test execution.

---

## Scope update — 20–26 Nov 2026 (read this first)

The board below was written on 16 Nov and predates the client's 20 Nov scope change. Current truth:

- **Single-vendor cart**: the whole cart goes to ONE dispensary (nearest open store preselected, shopper can switch). The old multi-dispensary split allocator (TASK-011 as originally written) is superseded by `Cart.selectedDispensaryId` + single-vendor preview.
- **Leafly is OUT** (TASK-013 superseded). Handoff is now platform adapters: WOOCOMMERCE / SHOPIFY / BIGCOMMERCE / DEEP_LINK / ORDER_REQUEST. All 10 seeded dispensaries are DEEP_LINK / platform OTHER, so the working path today is deep-link + manual item list. Auto cart-fill needs per-dispensary product IDs (VendorProductMapping), which the client has not sent yet.
- **Architecture**: `development/backend` (NestJS) is the single API and only Prisma/DB owner; `development/frontend` (Next.js 14) is the storefront/admin. The client's WordPress/WooCommerce site is the cart-entry front-end: its Add to Cart must call the custom backend API (SKU + quantity), the backend holds the single-dispensary cart and creates the order, then hands the shopper to that dispensary's site to pay. The WordPress-side connector is NOT built yet (waiting on WP access / API via team member).
- **10 real dispensaries** are seeded (Cannablooms, Culture House, Herbwell, Kings House of Fire, Nicklz, QUBE, Terp Bros Astoria, Terp Bros Ozone Park, Zen Zest Staten Island, Zen Zest Nassau) with hours + coverage ZIPs. Products are still 5 demo items; vendor mappings = 0.
- **Deadline conflict unresolved**: Fiverr/sheet shows 28 Nov 2026 7:13 PM (timezone not shown), client said 1 Dec 2026 hard deadline. No extension agreed yet.
- **26 Nov code check**: AdminGuard on admin API, shopper-token verification, single-vendor preview, deep-link handoff, Nginx geolocation, Woo sync deactivation guard, production fail-closed secrets, `.env.example` (backend + root), seed hygiene (no hardcoded webhook secrets; production seed requires SEED_ADMIN_PASSWORD) — all verified in code. Backend rebuilt 26 Nov. Test/build results are logged in `test.md` at the project root.

### Remaining / blocked on client
- Real product list (2–3 samples enough to start) — client to send.
- Per-dispensary platform + product IDs/SKUs — client to send (needed for auto cart-fill; deep-link works without).
- WordPress access + WooCommerce API key — being obtained via team member; connector build starts after receipt.
- Staging/testing subdomain + VPS/DNS — meeting plan: testing link first, client issues list, then migrate to main domain.
- Terrific live-show test with the client's real account — bridge code exists, never tested live.

---

## Active Task Board

> **Project**: Owtlet™ — 21+ Cannabis Marketplace + Live Shopping · **Hard Deadline**: Dec 1, 2026 (client) / Nov 28, 2026 7:13 PM (Fiverr — conflict unresolved) · **Roadmap**: [docs/14-implementation-roadmap.md](../docs/14-implementation-roadmap.md)  
> **Architecture Spine**: [docs/architecture-spine.md](../docs/architecture-spine.md) · **Ideation & Brainstorming**: [planning/brainstorming/owtlet-platform.md](brainstorming/owtlet-platform.md)  
>
> **Execution Strategy**:
> - **Phase 1 Tasks (Foundation & Cart)**: All dependencies for Phase 1 are cleared (`TASK-001` is `DONE`). Tasks `TASK-002` through `TASK-008` are marked `READY` to execute sequentially in priority order.
> - **Scope Guard (ADR-008)**: Platform is cannabis-only; accessories are handled on `owtlet.shop` by a separate team. `TASK-009` is `CANCELLED`.
> - **External Client Gates**: `TASK-017` (final product dataset), `TASK-019` (VPS/DNS cutover), WordPress connector (WP access + Woo API key), per-dispensary product IDs for auto cart-fill.

| Task ID | Task Title | Assignee | Dependencies | Status | Priority | Complexity Tier | Verification |
|---|---|---|---|---|---|---|---|
| [`TASK-001`](tasks/TASK-001.md) | Owtlet discovery, docs 01–14, brainstorming & task board | `iron_man` | None | `DONE` | `P0` | `HEAVY` | Phase 0 — Passed |
| [`TASK-002`](tasks/TASK-002.md) | Scaffold Next.js full-stack app + Prisma + Docker Postgres | `friday` | `TASK-001` | `DONE` | `P0` | `STANDARD` | Phase 1 — Passed |
| [`TASK-003`](tasks/TASK-003.md) | Owtlet brand tokens (owtlet.shop) & 6 UI states | `jarvis` | `TASK-001` | `DONE` | `P1` | `STANDARD` | Phase 1 — Passed |
| [`TASK-004`](tasks/TASK-004.md) | Prisma schema + migration + coverage ZIP seed | `edith` | `TASK-002` | `DONE` | `P0` | `HEAVY` | Phase 1 — Passed |
| [`TASK-005`](tasks/TASK-005.md) | 21+ age gate (middleware + cookie + UI) | `edith` | `TASK-002`, `TASK-003`, `TASK-004` | `DONE` | `P0` | `STANDARD` | Phase 1 — Passed |
| [`TASK-006`](tasks/TASK-006.md) | Catalog API + pages + one-price pricing + Shopify test-data import | `edith` | `TASK-003`, `TASK-004` | `DONE` | `P0` | `STANDARD` | Phase 1 — Passed |
| [`TASK-007`](tasks/TASK-007.md) | Custom cannabis cart (show-end + 30 min / 30-min sliding hold) | `edith` | `TASK-006` | `DONE` | `P0` | `HEAVY` | Phase 1 — Passed |
| [`TASK-008`](tasks/TASK-008.md) | Terrific embed + cartSync/goToCheckout bridge (live, replay, video) | `friday` | `TASK-007` | `DONE` | `P0` | `HEAVY` | Phase 1 — Passed (mock only; live account test pending) |
| [`TASK-009`](tasks/TASK-009.md) | Shopify accessories bridge (Cancelled per ADR-008) | `edith` | `TASK-007` | `CANCELLED` | `P1` | `STANDARD` | Phase 1 — Cancelled |
| [`TASK-010`](tasks/TASK-010.md) | Dispensary eligibility (pickup/delivery ZIPs, brand), hours, distance API | `edith` | `TASK-004` | `DONE` | `P0` | `STANDARD` | Phase 2 — Verified |
| [`TASK-011`](tasks/TASK-011.md) | Distribution allocator (fulfillment, store change, OOS) + parent/sub-orders | `edith` | `TASK-007`, `TASK-010` | `DONE` | `P0` | `HEAVY` | Superseded 20 Nov by single-vendor cart (see scope update) |
| [`TASK-012`](tasks/TASK-012.md) | Checkout UI (pickup/delivery → split → change store → OOS fixes → guest) | `friday` | `TASK-011`, `TASK-003` | `DONE` | `P0` | `STANDARD` | Phase 2 — Verified ✅ |
| [`TASK-013`](tasks/TASK-013.md) | Cannabis handoff (Leafly / retailer page) | `edith` | `TASK-011` | `CANCELLED` | `P0` | `HEAVY` | Superseded 20 Nov by platform handoff adapters (Woo/Shopify/BigCommerce/Deep-link) |
| [`TASK-014`](tasks/TASK-014.md) | Store confirmation webhook + order status | `edith` | `TASK-013` | `DONE` | `P1` | `STANDARD` | Phase 3 — Verified ✅ |
| [`TASK-015`](tasks/TASK-015.md) | Admin console (incl. brands, pickup/delivery, delivery hours, Owtlet price) | `friday` | `TASK-006`, `TASK-010` | `DONE` | `P1` | `STANDARD` | Phase 4 — Verified ✅ (incl. Woo sync + mapping CSV import) |
| [`TASK-016`](tasks/TASK-016.md) | Live shows + replays + shoppable videos; start/end show | `friday` | `TASK-008` | `DONE` | `P1` | `STANDARD` | Phase 4 — Verified ✅ |
| [`TASK-017`](tasks/TASK-017.md) | Final cannabis product dataset load | `edith` | `TASK-006` | `BLOCKED` | `P1` | `LIGHT` | Blocked on client product list (5 demo products seeded) |
| [`TASK-018`](tasks/TASK-018.md) | Full regression + E2E + chaos testing | `thanos` | `TASK-012`, `TASK-014`, `TASK-015`, `TASK-016`, `TASK-020`, `TASK-021` | `IN_PROGRESS` | `P0` | `STANDARD` | Test/build run in progress — see `test.md` |
| [`TASK-019`](tasks/TASK-019.md) | Security hardening + VPS deploy + owtlet.live redirect | `ultron` | `TASK-018` | `BLOCKED` | `P0` | `STANDARD` | Docker/Nginx ready; no staging/VPS deploy yet |
| [`TASK-020`](tasks/TASK-020.md) | Brand storefronts (channels) + brand-restricted checkout | `edith` | `TASK-006`, `TASK-011` | `DONE` | `P1` | `STANDARD` | Phase 3 — Verified ✅ |
| [`TASK-021`](tasks/TASK-021.md) | Optional shopper profile (addresses, default store) + checkout pre-fill | `edith` | `TASK-007`, `TASK-012` | `DONE` | `P1` | `STANDARD` | Phase 3 — Verified ✅ |
| `TASK-022` | WordPress connector (WP Add to Cart → custom API) | `edith` | WP access + Woo API key | `BLOCKED` | `P0` | `HEAVY` | Blocked on client access via team member |

---

## Phased Execution Roadmap

### Phase 0: Project Setup & Specification (Complete)
- `TASK-001`: Extract requirements, architecture spine, domain contracts, and initialize master task board. [Status: `DONE`]

### Phase 1: Core Foundation, Catalog & Cart (Current Sprint)
- `TASK-002`: Scaffold Next.js 14 App Router, Prisma ORM singleton, Docker Compose. [Status: `DONE`]
- `TASK-003`: Configure brand tokens (Mint `#70F1C7`, Ink `#0D221E`, Dela Gothic One) and 6 UI state primitives. [Status: `DONE`]
- `TASK-004`: Database migrations, seed NY coverage ZIPs (Manhattan, Queens, Brooklyn, Westchester, Long Island). [Status: `DONE`]
- `TASK-005`: 21+ Age Gate Edge Middleware (`middleware.ts`) and HMAC-signed attestation cookie (`owt_age`). [Status: `DONE`]
- `TASK-006`: PostgreSQL cannabis catalog API, filter bar, single show price, and Shopify test data import. [Status: `DONE`]
- `TASK-007`: Custom PostgreSQL cannabis cart API with 30-min-post-show hold rule (REQ-F-016). [Status: `DONE`]
- `TASK-008`: Client-side Terrific Live SDK v2 integration (`cartSyncHandler` & `goToCheckoutHandler`). [Status: `DONE` — mock-tested only]

### Phase 2: Fulfillment, Routing & Checkout Experience
- `TASK-010`: Dispensary eligibility engine (pickup/delivery ZIPs, STORE/DELIVERY hours in America/New_York). [Status: `DONE`]
- `TASK-011`: Multi-dispensary greedy order distribution (Parent Order + SubOrders) with OOS suggestions. [Status: `DONE` — superseded 20 Nov by single-vendor cart]
- `TASK-012`: Interactive checkout page with fulfillment toggle, store split cards, and change store picker. [Status: `DONE` ✅]

### Phase 3: Checkout Handoff & Channels
- `TASK-013`: Resilient `HandoffProvider` (Leafly primary, retailer web page fallback). [Status: `CANCELLED` — superseded by platform adapters]
- `TASK-014`: Dispensary order confirmation webhook (`POST /api/webhooks/store-confirmation`) and order tracking. [Status: `DONE` ✅]
- `TASK-015`: Admin console for products, inventory, dispensaries, brands, and order overrides. [Status: `DONE` ✅]
- `TASK-020`: Brand storefronts (`/brands/[slug]`) and brand-restricted dispensary checkout. [Status: `DONE` ✅]
- `TASK-021`: Optional shopper profile (`owt_shopper`), address book, and default store preference. [Status: `DONE` ✅]

### Phase 4: Media, Admin & Production Catalog
- `TASK-016`: Live show management, start/end show cart hold synchronization, and shoppable video rail. [Status: `DONE` ✅]
- `TASK-017`: Production cannabis catalog dataset ingestion (gated by Q-004). [Status: `BLOCKED` — client product list pending]

### Phase 5: Verification, Hardening & VPS Deployment
- `TASK-018`: Multi-perspective code review, E2E user journey testing, chaos fuzzing. [Status: `IN_PROGRESS` — see `test.md`]
- `TASK-019`: Docker production build, Nginx reverse proxy, Let's Encrypt SSL, and `owtlet.live` 301 redirect. [Status: `BLOCKED` — no staging/VPS yet]
- `TASK-022`: WordPress connector (WP Add to Cart → custom API). [Status: `BLOCKED` — WP access pending]

---

## Token Efficiency & Context Isolation Rules

To preserve **minimum tokens and maximum speed**:
1. **Never load `docs/01-14` by default**: Load **only** [docs/architecture-spine.md](../docs/architecture-spine.md) and your assigned `planning/tasks/TASK-XXX.md`.
2. **Pre-Implementation Check**: Always run `bash scripts/check-readiness.sh [TASK-ID]` before writing code.
3. **Execution Filter**: Always run test suites through `bash scripts/clean-run.sh` to keep context clean.
4. **Fresh Session Handoff**: At the end of each task, instruct the developer to start a fresh chat session using:
   `"planning/updateplanning.md পড়ে [Next TASK-ID] শুরু করো। [Tier: LEVEL_NAME]"`
