import { describe, it, expect } from 'vitest';
import { assessCompliance } from '../../lib/logic/anti-fronting.js';

describe('anti-fronting compliance', () => {
  it('flags expired tax clearance', () => {
    const res = assessCompliance({ taxClearanceExpiry: '2000-01-01', pacraActive: true, foreignParentHoldingPercent: 0 });
    expect(res.flagged).toBe(true);
    expect(res.flags).toContain('TAX_CLEARANCE_EXPIRED');
  });

  it('flags foreign parent >49.9', () => {
    const res = assessCompliance({ taxClearanceExpiry: new Date(Date.now() + 1000 * 60 * 60 * 24), pacraActive: true, foreignParentHoldingPercent: 50 });
    expect(res.flagged).toBe(true);
    expect(res.flags).toContain('FOREIGN_PARENT_GT_49_9');
  });
});
