import { describe, it, expect } from 'vitest';
import { 
  convertFeetToMeters, 
  convertMetersToFeet, 
  convertSqFtToSqMtr, 
  convertSqMtrToSqFt, 
  convertCuFtToCuMtr, 
  convertCuMtrToCuFt, 
  computeMeasurements, 
  estimateMaterialsForProject, 
  generateStandardBOQItems, 
  generateFullProjectEstimate,
  BOQ_NON_BINDING_DISCLAIMER,
  BOQ_NON_BINDING_DISCLAIMER_HI 
} from '../shared/utils/boqCalculator';

describe('SMART KAAM - BOQ & Construction Estimation Engine (Phase 4)', () => {
  it('converts units accurately between Imperial (Feet/SqFt) and Metric (Meters/SqMtr)', () => {
    // 100 feet to meters
    expect(convertFeetToMeters(100)).toBeCloseTo(30.48, 1);
    expect(convertMetersToFeet(30.48)).toBeCloseTo(100, 1);

    // 1000 sq ft to sq mtr
    const sqMtr = convertSqFtToSqMtr(1000);
    expect(sqMtr).toBe(92.9);
    expect(convertSqMtrToSqFt(sqMtr)).toBeCloseTo(1000, 0);

    // 100 cubic meters to cubic feet
    expect(convertCuMtrToCuFt(10)).toBeCloseTo(353.15, 1);
  });

  it('computes 30ft x 40ft G+1 residential building measurements correctly', () => {
    // 30 x 40 ft, 2 floors (G+1), 10 ft height
    const measurements = computeMeasurements(30, 40, 10, 'FEET', 4, 2);

    expect(measurements.builtUpAreaSqFt).toBe(2400); // 30 * 40 * 2
    expect(measurements.perimeterRunningFt).toBe(140); // 2 * (30 + 40)
    expect(measurements.wallAreaSqFt).toBeGreaterThan(2000);
    expect(measurements.volumeCuFt).toBe(24000); // 2400 * 10
  });

  it('calculates indicative material quantities for New House construction with wastage buffers', () => {
    const measurements = computeMeasurements(30, 40, 10, 'FEET', 3, 1); // 1200 sq ft built-up
    const materials = estimateMaterialsForProject('NEW_HOUSE', measurements);

    expect(materials.length).toBeGreaterThanOrEqual(5);

    // Cement check: ~1200 * 0.42 * 1.03 = ~519 bags
    const cement = materials.find((m) => m.id === 'mat_cement');
    expect(cement).toBeDefined();
    expect(cement?.estimatedQuantity).toBeGreaterThanOrEqual(500);
    expect(cement?.wastagePercentage).toBe(3);

    // Steel check: ~1200 * 3.8 * 1.04 = ~4742 kg
    const steel = materials.find((m) => m.id === 'mat_steel');
    expect(steel).toBeDefined();
    expect(steel?.estimatedQuantity).toBeGreaterThanOrEqual(4500);
    expect(steel?.wastagePercentage).toBe(4);

    // Bricks check: ~1200 * 20 * 1.06 = ~25,440 bricks
    const bricks = materials.find((m) => m.id === 'mat_bricks');
    expect(bricks).toBeDefined();
    expect(bricks?.estimatedQuantity).toBeGreaterThanOrEqual(24000);
  });

  it('calculates boundary wall construction materials with 9" brick masonry and mortar', () => {
    const measurements = computeMeasurements(25, 25, 6, 'FEET', 1, 1); // perimeter 100 Rft, 6ft height
    const materials = estimateMaterialsForProject('BOUNDARY_WALL', measurements);

    const bricks = materials.find((m) => m.id === 'mat_bw_bricks');
    expect(bricks).toBeDefined();
    expect(bricks?.estimatedQuantity).toBeGreaterThan(5000);

    const cement = materials.find((m) => m.id === 'mat_bw_cement');
    expect(cement).toBeDefined();
    expect(cement?.estimatedQuantity).toBeGreaterThanOrEqual(10);
  });

  it('generates itemized Bill of Quantities (BOQ) with material and labour cost breakdown', () => {
    const measurements = computeMeasurements(30, 40, 10, 'FEET', 3, 1);
    const boqItems = generateStandardBOQItems('NEW_HOUSE', measurements);

    expect(boqItems.length).toBeGreaterThanOrEqual(5);

    const rccItem = boqItems.find((i) => i.category === 'RCC Structure');
    expect(rccItem).toBeDefined();
    expect(rccItem?.materialTotal).toBeGreaterThan(0);
    expect(rccItem?.labourTotal).toBeGreaterThan(0);
    expect(rccItem?.itemTotal).toBe(rccItem!.materialTotal + rccItem!.labourTotal + rccItem!.otherCharges);
  });

  it('performs complete project estimate rollup with contingency and mandatory disclaimers', () => {
    const measurements = computeMeasurements(30, 40, 10, 'FEET', 3, 2);
    const estimate = generateFullProjectEstimate(
      'cust_01',
      'Amit Gupta',
      '2400 Sq Ft Faridabad Villa',
      'NEW_HOUSE',
      measurements,
      5, // 5% contingency
      0  // 0% tax
    );

    expect(estimate.summary.materialCost).toBeGreaterThan(0);
    expect(estimate.summary.labourCost).toBeGreaterThan(0);
    expect(estimate.summary.contingencyCost).toBeGreaterThan(0);
    expect(estimate.summary.grandTotal).toBe(
      estimate.summary.materialCost +
      estimate.summary.labourCost +
      estimate.summary.equipmentCost +
      estimate.summary.transportCost +
      estimate.summary.contingencyCost +
      estimate.summary.taxCost
    );

    expect(estimate.isNonBinding).toBe(true);
    expect(BOQ_NON_BINDING_DISCLAIMER).toContain('indicative');
    expect(BOQ_NON_BINDING_DISCLAIMER_HI).toContain('सांकेतिक');
  });
});

