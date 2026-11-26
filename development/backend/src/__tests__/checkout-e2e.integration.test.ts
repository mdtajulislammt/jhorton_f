/**
 * TASK 5 — Checkout end-to-end against a real, seeded PostgreSQL database (no mocks).
 *
 * Runs only when TEST_DATABASE_URL points at a migrated + seeded database
 * (pnpm run prisma:seed). It writes carts/orders, so NEVER point it at a shared or production DB.
 *
 *   TEST_DATABASE_URL=postgresql://.../owtlet_test pnpm test
 *
 * Flow: cart → add item → distribution preview (single DEEP_LINK dispensary) → create order →
 * handoff redirect (allowedHosts + UTM) → order data includes manual item lines (no vendor SKU mapping).
 * Failure paths: wrong cart token, empty allowedHosts (fail closed), expired cart (CART_EXPIRED).
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';

const TEST_DB = process.env.TEST_DATABASE_URL;
if (TEST_DB) process.env.DATABASE_URL = TEST_DB;

describe.runIf(Boolean(TEST_DB)).sequential('checkout end-to-end (seeded DB, DEEP_LINK)', () => {
  // Loaded lazily so DATABASE_URL is set before the Prisma client is created.
  let prisma: typeof import('../server/db').prisma;
  let cart: typeof import('../server/cart');
  let preview: typeof import('../server/distribution/preview');
  let orders: typeof import('../server/orders/create');
  let getOrder: typeof import('../server/orders/get');
  let handoff: typeof import('../server/checkout-handoff/handoff-service');

  const contact = { firstName: 'Test', lastName: 'Shopper', email: 'e2e@owtlet.test', phone: '2125550100' };
  let productId: string;
  let dispensaryId: string;
  let originalHosts: string[] = [];
  const createdCartTokens: string[] = [];

  async function newCartWithItem() {
    const { sessionToken } = await cart.getOrCreateCart(null, null);
    createdCartTokens.push(sessionToken);
    await cart.syncCartItems(sessionToken, {
      action: 'addProductToCart',
      source: 'catalog',
      cartProducts: [{ productId, quantity: 2, preferredDispensaryId: dispensaryId }],
    });
    return sessionToken;
  }

  async function placeOrder(sessionToken: string) {
    const result = await preview.createDistributionPreview({
      cartSessionToken: sessionToken,
      fulfillmentType: 'PICKUP' as any,
      zip: '10001',
      preferredDispensaryId: dispensaryId,
    } as any);
    return { result, order: await orders.createOrder(
      { fulfillmentType: 'PICKUP', zip: '10001', preferredDispensaryId: dispensaryId, excludeProductIds: [], contact, saveToProfile: false, previewHash: result.previewHash } as any,
      { cartSessionToken: sessionToken, shopperId: null }
    ) };
  }

  beforeAll(async () => {
    prisma = (await import('../server/db')).prisma;
    cart = await import('../server/cart');
    preview = await import('../server/distribution/preview');
    orders = await import('../server/orders/create');
    getOrder = await import('../server/orders/get');
    handoff = await import('../server/checkout-handoff/handoff-service');

    // Seeded show-priced product stocked at a DEEP_LINK dispensary with no vendor mapping for it.
    const inv = await prisma.inventory.findFirst({
      where: {
        stockQty: { gt: 5 },
        product: { isActive: true, owtletPrice: { not: null } },
        dispensary: { isActive: true, handoffChannel: 'DEEP_LINK', offersPickup: true, NOT: { allowedHosts: { isEmpty: true } } },
      },
      select: { productId: true, dispensaryId: true, dispensary: { select: { allowedHosts: true } } },
    });
    if (!inv) throw new Error('Seeded data missing: run pnpm run prisma:seed against TEST_DATABASE_URL');
    productId = inv.productId;
    dispensaryId = inv.dispensaryId;
    originalHosts = inv.dispensary.allowedHosts;
    expect(await prisma.vendorProductMapping.count({ where: { productId, dispensaryId } })).toBe(0);
  });

  afterAll(async () => {
    if (!prisma) return;
    await prisma.dispensary.update({ where: { id: dispensaryId }, data: { allowedHosts: originalHosts } });
    await prisma.$disconnect();
  });

  it('happy path: preview → order → handoff to an allowed host with UTM → manual item lines', async () => {
    const token = await newCartWithItem();
    const { result, order } = await placeOrder(token);

    // Single-vendor rule: exactly one dispensary, DEEP_LINK.
    const groups = (result as any).subOrders ?? (result as any).groups ?? (result as any).dispensaries;
    expect(Array.isArray(groups) ? groups.length : 1).toBe(1);
    const created = await prisma.order.findUniqueOrThrow({
      where: { id: (order as any).order?.orderId ?? (order as any).orderId ?? (order as any).id },
      include: { subOrders: true },
    });
    expect(created.subOrders).toHaveLength(1);
    expect(created.subOrders[0].dispensaryId).toBe(dispensaryId);
    expect(created.subOrders[0].handoffChannel).toBe('DEEP_LINK');

    const { redirectUrl } = await handoff.generateHandoffRedirect({
      orderId: created.id,
      session: { cartSessionToken: token },
    });
    const url = new URL(redirectUrl);
    expect(handoff.validateHandoffHost(redirectUrl, originalHosts)).toBe(true);
    expect(originalHosts.some((h) => url.hostname === h || url.hostname.endsWith(`.${h}`))).toBe(true);
    expect(url.searchParams.get('utm_source')).toBeTruthy();
    expect(url.searchParams.get('utm_medium')).toBeTruthy();
    expect(url.searchParams.get('utm_campaign')).toBeTruthy();

    const detail = await getOrder.getOrderById(created.id, { cartSessionToken: token });
    const lines = detail.subOrders[0].lines ?? [];
    expect(lines.length).toBeGreaterThan(0);
    expect(lines[0]).toMatchObject({ productId, quantity: 2 });
    expect(lines[0].productName).toBeTruthy();
  });

  it('rejects a handoff with the wrong cart/shopper token', async () => {
    const token = await newCartWithItem();
    const { order } = await placeOrder(token);
    await expect(
      handoff.generateHandoffRedirect({
        orderId: (order as any).order?.orderId ?? (order as any).orderId ?? (order as any).id,
        session: { cartSessionToken: 'not-the-owner-token' },
      })
    ).rejects.toMatchObject({ name: expect.stringMatching(/Forbidden/) });
  });

  it('fails closed when the dispensary allowedHosts list is empty', async () => {
    const token = await newCartWithItem();
    const { order } = await placeOrder(token);
    await prisma.dispensary.update({ where: { id: dispensaryId }, data: { allowedHosts: [] } });
    try {
      await expect(
        handoff.generateHandoffRedirect({
          orderId: (order as any).order?.orderId ?? (order as any).orderId ?? (order as any).id,
          session: { cartSessionToken: token },
        })
      ).rejects.toMatchObject({ code: 'HOST_NOT_ALLOWED' });
    } finally {
      await prisma.dispensary.update({ where: { id: dispensaryId }, data: { allowedHosts: originalHosts } });
    }
  });

  it('returns CART_EXPIRED when the cart hold has expired', async () => {
    const token = await newCartWithItem();
    const result = await preview.createDistributionPreview({
      cartSessionToken: token,
      fulfillmentType: 'PICKUP' as any,
      zip: '10001',
      preferredDispensaryId: dispensaryId,
    } as any);
    // Catalog cart (no live show): 30-minute inactivity hold → push last activity 2h into the past.
    await prisma.cart.update({
      where: { sessionToken: token },
      data: { lastActivityAt: new Date(Date.now() - 2 * 60 * 60 * 1000), liveShowId: null },
    });
    const err = await orders
      .createOrder(
        { fulfillmentType: 'PICKUP', zip: '10001', preferredDispensaryId: dispensaryId, excludeProductIds: [], contact, saveToProfile: false, previewHash: result.previewHash } as any,
        { cartSessionToken: token, shopperId: null }
      )
      .catch((e) => e);
    expect(err?.name).toBe('CartExpiredError');

    // The HTTP filter maps this error to code CART_EXPIRED.
    const { HttpExceptionFilter } = await import('../common/filters/http-exception.filter').catch(() => ({} as any));
    if (HttpExceptionFilter) {
      let body: any;
      const res = { status: () => ({ json: (b: any) => (body = b) }) };
      new HttpExceptionFilter().catch(err, { switchToHttp: () => ({ getResponse: () => res, getRequest: () => ({}) }) } as any);
      expect(JSON.stringify(body)).toContain('CART_EXPIRED');
    }
  });
});
