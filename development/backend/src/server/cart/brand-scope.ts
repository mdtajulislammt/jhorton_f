import { prisma } from '../db';

/**
 * Brand channel isolation (REQ-F-011, AC-BRD-02): a line added on /brands/[slug] carries
 * channelBrandId and may only be fulfilled by that brand's assigned partner stores.
 *
 * Returns the dispensary ids allowed for every branded line in the cart (the intersection
 * across brands), or null when the cart has no branded lines (no restriction).
 */
export async function getBrandAllowedDispensaryIds(
  channelBrandIds: Array<string | null | undefined>
): Promise<Set<string> | null> {
  const brandIds = Array.from(new Set(channelBrandIds.filter((id): id is string => !!id)));
  if (brandIds.length === 0) return null;

  const rows = await prisma.brandDispensary.findMany({
    where: { brandId: { in: brandIds } },
    select: { brandId: true, dispensaryId: true },
  });

  const storesFor = (brandId: string) =>
    new Set<string>(rows.filter((r) => r.brandId === brandId).map((r) => r.dispensaryId));

  return brandIds
    .slice(1)
    .reduce<Set<string>>((allowed, brandId) => {
      const forBrand = storesFor(brandId);
      return new Set(Array.from(allowed).filter((id) => forBrand.has(id)));
    }, storesFor(brandIds[0]));
}
