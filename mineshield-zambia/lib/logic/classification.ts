export type CitizenCategory =
  | 'CITIZEN_OWNED'
  | 'CITIZEN_EMPOWERED'
  | 'CITIZEN_INFLUENCED'
  | 'FOREIGN';

/**
 * Classify percent Zambian citizen equity into statutory bands per SI 68 of 2025.
 * Rules (interpreted from spec):
 * - CITIZEN_OWNED: >= 50.1
 * - CITIZEN_EMPOWERED: 25.0 to 50.0 (inclusive)
 * - CITIZEN_INFLUENCED: 5.0 to 24.9 (inclusive)
 * - FOREIGN: < 5.0
 */
export function classifyCitizenOwnership(percent: number): CitizenCategory {
  if (!Number.isFinite(percent)) throw new TypeError('percent must be a finite number');
  // Normalize to 1 decimal place for boundary consistency
  const p = Math.round(percent * 1000) / 1000; // keep 3 decimals safe

  if (p >= 50.1) return 'CITIZEN_OWNED';
  if (p >= 25.0 && p <= 50.0) return 'CITIZEN_EMPOWERED';
  if (p >= 5.0 && p <= 24.9) return 'CITIZEN_INFLUENCED';
  return 'FOREIGN';
}
