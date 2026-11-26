import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

/**
 * TASK 4 — session secrets must fail closed in production.
 * Each module is imported fresh (vi.resetModules) so module-level state (warn-once) starts clean.
 */
const MODULES = [
  {
    name: 'admin',
    envVar: 'ADMIN_SESSION_SECRET',
    load: () => import('../server/admin/crypto'),
    sign: (m: any) => m.signAdminToken({ userId: 'u1', role: 'SUPERADMIN' }),
    verify: (m: any) => m.verifyAdminToken('u1.SUPERADMIN.9999999999999.deadbeef'),
  },
  {
    name: 'age-session',
    envVar: 'AGE_COOKIE_SECRET',
    load: () => import('../server/age-session/crypto'),
    sign: (m: any) => m.signAgeToken(),
    verify: (m: any) => m.verifyAgeToken('nonce.9999999999999.deadbeef'),
  },
  {
    name: 'shopper-account',
    envVar: 'SHOPPER_SESSION_SECRET',
    load: () => import('../server/shopper-account/crypto'),
    sign: (m: any) => m.signShopperToken({ shopperId: 's1' }),
    verify: (m: any) => m.verifyShopperToken('s1.9999999999999.deadbeef'),
  },
];

describe('crypto modules fail closed without their secret', () => {
  const saved: Record<string, string | undefined> = {};

  beforeEach(() => {
    vi.resetModules();
    saved.NODE_ENV = process.env.NODE_ENV;
    for (const m of MODULES) saved[m.envVar] = process.env[m.envVar];
  });

  afterEach(() => {
    vi.restoreAllMocks();
    for (const [k, v] of Object.entries(saved)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  });

  for (const m of MODULES) {
    it(`${m.name}: signing throws in production when ${m.envVar} is missing`, async () => {
      (process.env as Record<string, string>).NODE_ENV = 'production';
      delete process.env[m.envVar];
      const mod = await m.load();
      await expect(m.sign(mod)).rejects.toThrow(m.envVar);
    });

    it(`${m.name}: verification never succeeds in production when ${m.envVar} is missing`, async () => {
      (process.env as Record<string, string>).NODE_ENV = 'production';
      delete process.env[m.envVar];
      const mod = await m.load();
      let result: any;
      try {
        result = await m.verify(mod);
      } catch (err) {
        expect(String(err)).toContain(m.envVar);
        return;
      }
      expect(result?.valid ?? result?.isValid ?? false).toBe(false);
    });

    it(`${m.name}: dev fallback works and warns only once`, async () => {
      (process.env as Record<string, string>).NODE_ENV = 'development';
      delete process.env[m.envVar];
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const mod = await m.load();
      await m.sign(mod);
      await m.sign(mod);
      const hits = warn.mock.calls.filter((c) => String(c[0]).includes(m.envVar));
      expect(hits).toHaveLength(1);
    });
  }
});
