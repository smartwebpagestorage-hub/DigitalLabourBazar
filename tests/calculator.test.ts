import { describe, it, expect } from 'vitest';
import { 
  calculateDailyWage, 
  calculateHourlyCost, 
  calculateAreaCost, 
  calculatePieceCost, 
  calculateCombinedEstimate,
  ESTIMATE_NON_BINDING_DISCLAIMER,
  ESTIMATE_NON_BINDING_DISCLAIMER_HI 
} from '../shared/utils/calculator';
import { EstimateItem } from '../shared/types/jobs';

describe('SMART KAAM - Smart Cost Calculator Engine (Phase 3)', () => {
  it('calculates Daily Wage correctly (Daily Rate × Workers × Days)', () => {
    // 2 Masons @ ₹900/day for 6 days
    const result1 = calculateDailyWage(900, 2, 6);
    expect(result1.subtotal).toBe(10800);
    expect(result1.breakdown).toContain('₹900 × 2 Workers × 6 Days');

    // 1 Helper @ ₹650/day for 10 days
    const result2 = calculateDailyWage(650, 1, 10);
    expect(result2.subtotal).toBe(6500);
  });

  it('calculates Hourly Rate correctly (Hourly Rate × Workers × Hours)', () => {
    // 1 Electrician @ ₹150/hour for 4 hours
    const result1 = calculateHourlyCost(150, 1, 4);
    expect(result1.subtotal).toBe(600);
    expect(result1.breakdown).toContain('₹150 × 1 Workers × 4 Hours');

    // 2 AC Technicians @ ₹200/hour for 3 hours
    const result2 = calculateHourlyCost(200, 2, 3);
    expect(result2.subtotal).toBe(1200);
  });

  it('calculates Square Foot area cost correctly (Rate × Total Area)', () => {
    // Tile Fitting: ₹35/sq ft for 500 sq ft
    const result1 = calculateAreaCost(35, 500);
    expect(result1.subtotal).toBe(17500);
    expect(result1.breakdown).toContain('₹35/sq ft × 500 Sq Ft');

    // Painting: ₹12/sq ft for 1000 sq ft
    const result2 = calculateAreaCost(12, 1000);
    expect(result2.subtotal).toBe(12000);
  });

  it('calculates Per Piece work cost correctly (Rate × Number of Pieces)', () => {
    // Door frame fitting: ₹120 per piece for 15 frames
    const result = calculatePieceCost(120, 15);
    expect(result.subtotal).toBe(1800);
    expect(result.breakdown).toContain('₹120/pc × 15 Items');
  });

  it('calculates combined multi-worker multi-skill house estimate with duration', () => {
    const items: EstimateItem[] = [
      {
        id: '1',
        category: 'masonry',
        skillNameEn: 'Masonry',
        skillNameHi: 'मिस्त्री कार्य',
        calculationType: 'DAILY',
        unit: 'PER_DAY',
        rate: 900,
        workersCount: 2,
        durationOrQuantity: 5,
        subtotal: 9000 // 900 * 2 * 5
      },
      {
        id: '2',
        category: 'labour',
        skillNameEn: 'Helper',
        skillNameHi: 'हेल्पर',
        calculationType: 'DAILY',
        unit: 'PER_DAY',
        rate: 650,
        workersCount: 2,
        durationOrQuantity: 5,
        subtotal: 6500 // 650 * 2 * 5
      },
      {
        id: '3',
        category: 'tiling',
        skillNameEn: 'Tiles',
        skillNameHi: 'टाइल',
        calculationType: 'SQFT',
        unit: 'PER_SQ_FT',
        rate: 35,
        workersCount: 1,
        durationOrQuantity: 200,
        subtotal: 7000 // 35 * 200
      }
    ];

    const estimate = calculateCombinedEstimate(
      'Sector 15 Boundary Wall & Tiling',
      'cust_amit_01',
      items
    );

    expect(estimate.items.length).toBe(3);
    expect(estimate.totalLabourCost).toBe(22500); // 9000 + 6500 + 7000
    expect(estimate.estimatedDurationDays).toBe(5);
    expect(estimate.isNonBinding).toBe(true);
    expect(estimate.disclaimer).toContain('non-binding');
  });

  it('strictly enforces non-binding estimate legal disclaimer in both English and Hindi', () => {
    expect(ESTIMATE_NON_BINDING_DISCLAIMER).toContain('indicative');
    expect(ESTIMATE_NON_BINDING_DISCLAIMER).toContain('non-binding');
    expect(ESTIMATE_NON_BINDING_DISCLAIMER_HI).toContain('गैर-बाध्यकारी');
    expect(ESTIMATE_NON_BINDING_DISCLAIMER_HI).toContain('सांकेतिक');
  });
});
