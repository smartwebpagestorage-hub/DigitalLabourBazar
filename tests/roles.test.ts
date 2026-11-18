import { describe, it, expect } from 'vitest';
import { MASTER_ROLES, ROLE_LIST } from '../shared/constants/roles';
import { RoleCode } from '../shared/types/user';

describe('SMART KAAM - Master 22 Roles Definition', () => {
  const EXPECTED_22_ROLES: RoleCode[] = [
    'LABOUR',
    'MASON',
    'CARPENTER',
    'ELECTRICIAN',
    'PLUMBER',
    'PAINTER',
    'WELDER',
    'TILE_MARBLE',
    'FLOORING',
    'POP_WORKER',
    'FALSE_CEILING',
    'AC_TECHNICIAN',
    'CIVIL_ENGINEER',
    'ARCHITECT',
    'INTERIOR_DESIGNER',
    'STRUCTURAL_ENG',
    'SITE_SUPERVISOR',
    'CONTRACTOR',
    'CONSTRUCTION_CO',
    'MATERIAL_SUPPLIER',
    'CUSTOMER',
    'OTHER_PRO'
  ];

  it('should contain all 22 required roles in MASTER_ROLES', () => {
    expect(ROLE_LIST.length).toBeGreaterThanOrEqual(22);
    EXPECTED_22_ROLES.forEach(code => {
      expect(MASTER_ROLES[code]).toBeDefined();
      expect(MASTER_ROLES[code].code).toBe(code);
    });
  });

  it('should have complete bilingual (English and Hindi) metadata for every role', () => {
    ROLE_LIST.forEach(role => {
      expect(role.nameEn).toBeTruthy();
      expect(role.nameHi).toBeTruthy();
      expect(role.descriptionEn).toBeTruthy();
      expect(role.descriptionHi).toBeTruthy();
      expect(role.category).toBeTruthy();
      expect(role.icon).toBeTruthy();
    });
  });

  it('should have suggested rate ranges for trade providers', () => {
    const tradeRoles: RoleCode[] = ['MASON', 'LABOUR', 'CARPENTER', 'ELECTRICIAN', 'PLUMBER', 'PAINTER'];
    tradeRoles.forEach(code => {
      const r = MASTER_ROLES[code];
      expect(r.isProvider).toBe(true);
      expect(r.suggestedMinRate).toBeGreaterThan(0);
      expect(r.suggestedMaxRate).toBeGreaterThanOrEqual(r.suggestedMinRate!);
      expect(r.defaultRateUnit).toBeDefined();
    });
  });
});

