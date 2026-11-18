import { describe, it, expect } from 'vitest';
import { WorkerSkillRate } from '../shared/types/skills';
import { 
  calculateSkillCost, 
  validateWorkerRate, 
  formatSkillRateDisplay 
} from '../shared/utils/rateCalculator';

describe('SMART KAAM - Worker Multiple Skills & Individual Rates (Section 4)', () => {
  it('correctly calculates costs across different rate units', () => {
    // A. Daily wage: ₹900/day for 5 days
    const dailyCalc = calculateSkillCost(900, 'PER_DAY', 5);
    expect(dailyCalc.totalCost).toBe(4500);

    // B. Square foot: ₹35/sq ft for 500 sq ft
    const sqFtCalc = calculateSkillCost(35, 'PER_SQ_FT', 500);
    expect(sqFtCalc.totalCost).toBe(17500);

    // C. Hourly rate: ₹120/hr for 8 hours
    const hrCalc = calculateSkillCost(120, 'PER_HOUR', 8);
    expect(hrCalc.totalCost).toBe(960);

    // D. Running foot: ₹110/Rft for 20 Rft
    const rftCalc = calculateSkillCost(110, 'PER_RUNNING_FT', 20);
    expect(rftCalc.totalCost).toBe(2200);
  });

  it('validates worker rate rules strictly', () => {
    // Valid rate
    const validRate: WorkerSkillRate = {
      id: 'brick_work',
      skillNameEn: 'Brick Wall',
      skillNameHi: 'ईंट चुनाई',
      categoryId: 'masonry',
      rateUnit: 'PER_DAY',
      standardRate: 900,
      minimumRate: 800,
      isNegotiable: true,
      rateOnRequest: false,
      experienceYears: 10,
      isAvailable: true,
      updatedAt: '2026-03-01'
    };
    expect(validateWorkerRate(validRate).isValid).toBe(true);

    // Invalid: Minimum rate exceeds standard rate
    const invalidMinRate: Partial<WorkerSkillRate> = {
      ...validRate,
      standardRate: 800,
      minimumRate: 950
    };
    const resMin = validateWorkerRate(invalidMinRate);
    expect(resMin.isValid).toBe(false);
    expect(resMin.errors.some(e => e.includes('exceed'))).toBe(true);

    // Invalid: Standard rate <= 0
    const invalidZeroRate: Partial<WorkerSkillRate> = {
      ...validRate,
      standardRate: 0
    };
    expect(validateWorkerRate(invalidZeroRate).isValid).toBe(false);
  });

  it('handles "Rate on Request" mode properly', () => {
    const rateOnRequest: WorkerSkillRate = {
      id: 'large_turnkey',
      skillNameEn: 'Turnkey Construction',
      skillNameHi: 'संपूर्ण निर्माण',
      categoryId: 'contracting',
      rateUnit: 'PER_PROJECT',
      standardRate: 0,
      minimumRate: 0,
      isNegotiable: true,
      rateOnRequest: true,
      experienceYears: 15,
      isAvailable: true,
      updatedAt: '2026-03-01'
    };

    expect(validateWorkerRate(rateOnRequest).isValid).toBe(true);
    expect(formatSkillRateDisplay(rateOnRequest, 'en')).toBe('Rate on Request');
    expect(formatSkillRateDisplay(rateOnRequest, 'hi')).toContain('पूछताछ पर दर');
  });

  it('formats rates with negotiable indicators in English and Hindi', () => {
    const rate: WorkerSkillRate = {
      id: 'tile_fitting',
      skillNameEn: 'Tile Fitting',
      skillNameHi: 'टाइल फिटिंग',
      categoryId: 'tiling_marble',
      rateUnit: 'PER_SQ_FT',
      standardRate: 35,
      minimumRate: 30,
      isNegotiable: true,
      rateOnRequest: false,
      experienceYears: 8,
      isAvailable: true,
      updatedAt: '2026-03-01'
    };

    expect(formatSkillRateDisplay(rate, 'en')).toBe('₹35/sq ft (Nego.)');
    expect(formatSkillRateDisplay(rate, 'hi')).toBe('₹35/वर्ग फुट (परक्राम्य)');
  });
});

