/**
 * Anti-fronting & Compliance Risk
 * Flags supplier if:
 * - ZRA Tax Clearance expired
 * - PACRA inactive
 * - foreign parent holding exceeds 49.9%
 */

export type ComplianceInput = {
  taxClearanceExpiry?: string | Date | null;
  pacraActive?: boolean;
  foreignParentHoldingPercent?: number;
};

export type ComplianceResult = {
  flagged: boolean;
  flags: string[];
  riskScore: number; // 0-100
};

export function assessCompliance(input: ComplianceInput): ComplianceResult {
  const flags: string[] = [];
  let score = 0;

  const now = new Date();

  if (input.taxClearanceExpiry) {
    const expiry = input.taxClearanceExpiry instanceof Date ? input.taxClearanceExpiry : new Date(input.taxClearanceExpiry);
    if (isNaN(expiry.getTime()) || expiry < now) {
      flags.push('TAX_CLEARANCE_EXPIRED');
      score += 50;
    }
  } else {
    // Missing clearance treated as high risk
    flags.push('TAX_CLEARANCE_MISSING');
    score += 40;
  }

  if (input.pacraActive === false) {
    flags.push('PACRA_INACTIVE');
    score += 30;
  }

  const foreignHolding = input.foreignParentHoldingPercent ?? 0;
  if (foreignHolding > 49.9) {
    flags.push('FOREIGN_PARENT_GT_49_9');
    score += 40;
  }

  // Cap score at 100
  score = Math.min(100, score);

  return {
    flagged: flags.length > 0,
    flags,
    riskScore: score,
  };
}
