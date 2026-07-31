import { describe, it, expect } from 'vitest';
import { evaluatedPrice, rankBids, isAllowedOnNonCore } from '../../lib/logic/preference.js';

import type { CitizenCategory } from '../../lib/logic/classification.js';

describe('preference evaluation', () => {
  it('applies 15% preference for CITIZEN_OWNED', () => {
    const price = evaluatedPrice(100000, 'CITIZEN_OWNED' as CitizenCategory);
    expect(price).toBe(85000);
  });

  it('ranks bids by evaluated price', () => {
    const bids = [
      { supplierId: 'a', bidPrice: 100, category: 'FOREIGN' as CitizenCategory },
      { supplierId: 'b', bidPrice: 110, category: 'CITIZEN_OWNED' as CitizenCategory },
    ];
    const ranked = rankBids(bids);
    // evaluated: a=100, b=110*(1-0.15)=93.5 => b should win
    expect(ranked[0].supplierId).toBe('b');
  });

  it('blocks non-citizen on non-core reserved categories', () => {
    expect(isAllowedOnNonCore('Catering', 'FOREIGN' as CitizenCategory)).toBe(false);
    expect(isAllowedOnNonCore('Catering', 'CITIZEN_EMPOWERED' as CitizenCategory)).toBe(true);
  });
});
