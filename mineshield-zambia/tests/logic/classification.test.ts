import { describe, it, expect } from 'vitest';
import { classifyCitizenOwnership } from '../../lib/logic/classification.js';

describe('classification edge cases', () => {
  it('classifies >=50.1 as CITIZEN_OWNED', () => {
    expect(classifyCitizenOwnership(50.1)).toBe('CITIZEN_OWNED');
    expect(classifyCitizenOwnership(75)).toBe('CITIZEN_OWNED');
  });

  it('classifies 50.0 as CITIZEN_EMPOWERED', () => {
    expect(classifyCitizenOwnership(50.0)).toBe('CITIZEN_EMPOWERED');
  });

  it('classifies 25.0 as CITIZEN_EMPOWERED', () => {
    expect(classifyCitizenOwnership(25.0)).toBe('CITIZEN_EMPOWERED');
  });

  it('classifies 24.9 as CITIZEN_INFLUENCED', () => {
    expect(classifyCitizenOwnership(24.9)).toBe('CITIZEN_INFLUENCED');
  });

  it('classifies <5.0 as FOREIGN', () => {
    expect(classifyCitizenOwnership(4.99)).toBe('FOREIGN');
    expect(classifyCitizenOwnership(0)).toBe('FOREIGN');
  });
});
