import type { CitizenCategory } from './classification.js';

export function preferenceFactorForCategory(cat: CitizenCategory): number {
  switch (cat) {
    case 'CITIZEN_OWNED':
      return 0.15;
    case 'CITIZEN_EMPOWERED':
      return 0.10;
    case 'CITIZEN_INFLUENCED':
      return 0.05;
    case 'FOREIGN':
    default:
      return 0.0;
  }
}

export function evaluatedPrice(bidPrice: number, cat: CitizenCategory): number {
  if (bidPrice < 0) throw new TypeError('bidPrice must be >= 0');
  const factor = preferenceFactorForCategory(cat);
  return +(bidPrice * (1 - factor)).toFixed(2);
}

export type Bid = { supplierId: string; bidPrice: number; category: CitizenCategory };

export function rankBids(bids: Bid[]) {
  return bids
    .map((b) => ({ ...b, evaluated: evaluatedPrice(b.bidPrice, b.category) }))
    .sort((a, b) => a.evaluated - b.evaluated);
}

/**
 * Non-core reserved categories (must be 100% reserved to CITIZEN_OWNED or CITIZEN_EMPOWERED)
 */
export const NON_CORE_RESERVED = new Set(['Catering', 'Security', 'Local Haulage', 'Cleaning', 'Groundskeeping']);

export function isAllowedOnNonCore(categoryName: string, cat: CitizenCategory): boolean {
  if (!NON_CORE_RESERVED.has(categoryName)) return true;
  return cat === 'CITIZEN_OWNED' || cat === 'CITIZEN_EMPOWERED';
}
