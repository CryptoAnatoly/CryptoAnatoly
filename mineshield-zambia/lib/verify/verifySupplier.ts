import 'dotenv/config';
import { prisma } from '../db/prisma.js';
import { cacheSet, cacheGet } from '../cache/simpleCache.js';

const BASE = process.env.STATUTORY_API_BASE || 'http://localhost:3000';

export type VerifyResult = {
  tpin: string;
  pacra: any;
  zra: any;
  updated: boolean;
};

export async function verifySupplier(tpin: string): Promise<VerifyResult> {
  const cacheKey = `verify:${tpin}`;
  const cached = cacheGet(cacheKey);
  if (cached) return cached as VerifyResult;

  // Call mock ZRA
  const zraRes = await fetch(`${BASE}/api/statutory/zra?tpin=${encodeURIComponent(tpin)}`);
  if (!zraRes.ok) throw new Error('ZRA mock call failed');
  const zra = await zraRes.json();

  // Call mock PACRA (we don't have reg from tpin but will pass a placeholder)
  const pacraRes = await fetch(`${BASE}/api/statutory/pacra?reg=PACRA-${tpin.slice(-6)}`);
  if (!pacraRes.ok) throw new Error('PACRA mock call failed');
  const pacra = await pacraRes.json();

  // Try to find supplier by TPIN
  const supplier = await prisma.supplierProfile.findFirst({ where: { tpin } });
  let updated = false;
  if (supplier) {
    // Upsert tax clearance
    const expiry = new Date(zra.taxClearanceExpiry);
    const active = zra.valid && expiry > new Date();

    const existing = await prisma.taxClearance.findUnique({ where: { supplierId: supplier.id } });
    if (existing) {
      await prisma.taxClearance.update({ where: { supplierId: supplier.id }, data: { expiryDate: expiry, active } });
    } else {
      await prisma.taxClearance.create({ data: { supplierId: supplier.id, expiryDate: expiry, active } });
    }
    updated = true;

    // Log PACRA status
    await prisma.complianceAuditLog.create({ data: { supplierId: supplier.id, message: `PACRA active: ${pacra.pacraActive}`, severity: pacra.pacraActive ? 'info' : 'warning' } });
  }

  const result: VerifyResult = { tpin, pacra, zra, updated };

  // Cache for 15 minutes
  cacheSet(cacheKey, result, 60 * 15);

  return result;
}
