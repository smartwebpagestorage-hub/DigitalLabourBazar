import { describe, it, expect } from 'vitest';
import { materialMarketplaceService } from '../web/src/services/materialMarketplaceService';
import { boqService } from '../web/src/services/boqService';
import { computeMeasurements, generateFullProjectEstimate } from '../shared/utils/boqCalculator';

describe('SMART KAAM - Material Marketplace & BOQ Export (Phase 4)', () => {
  it('retrieves verified Faridabad suppliers across various trade hubs', () => {
    const suppliers = materialMarketplaceService.getAllSuppliers();
    expect(suppliers.length).toBeGreaterThanOrEqual(4);

    const first = suppliers[0];
    expect(first.city).toBe('Faridabad');
    expect(first.verified).toBe(true);
    expect(first.categoriesSupplied.length).toBeGreaterThan(0);
  });

  it('searches products by brand and category (UltraTech, Tata Tiscon, Bricks)', () => {
    // Search for cement
    const cementProducts = materialMarketplaceService.searchProducts('', 'CEMENT');
    expect(cementProducts.length).toBeGreaterThanOrEqual(2);
    expect(cementProducts.some((p) => p.brand === 'UltraTech')).toBe(true);

    // Search for steel by keyword
    const steelProducts = materialMarketplaceService.searchProducts('Tiscon');
    expect(steelProducts.length).toBeGreaterThanOrEqual(1);
    expect(steelProducts[0].category).toBe('STEEL');

    // Search for bricks
    const brickProducts = materialMarketplaceService.searchProducts('Bricks', 'BRICKS_BLOCKS');
    expect(brickProducts.length).toBeGreaterThanOrEqual(1);
    expect(brickProducts[0].unit).toContain('1000');
  });

  it('generates valid WhatsApp enquiry URL with product, quantity, and Faridabad delivery sector', () => {
    const products = materialMarketplaceService.getAllProducts();
    const product = products[0];

    const waUrl = materialMarketplaceService.generateWhatsAppEnquiryUrl({
      supplierId: product.supplierId,
      customerName: 'Amit Gupta',
      customerPhone: '+919811002233',
      deliverySector: 'Sector 15',
      productName: product.name,
      quantity: 50,
      unit: product.unit
    });

    expect(waUrl).toContain('https://wa.me/');
    expect(waUrl).toContain(encodeURIComponent('Amit Gupta'));
    expect(waUrl).toContain(encodeURIComponent('Sector 15'));
  });

  it('generates complete CSV/Excel export string for BOQ estimates', () => {
    const measurements = computeMeasurements(30, 40, 10, 'FEET', 3, 1);
    const estimate = generateFullProjectEstimate(
      'usr_test',
      'Amit Gupta',
      'BOQ Export Test',
      'NEW_HOUSE',
      measurements
    );

    const csvContent = boqService.generateBOQCSV(estimate);

    expect(csvContent).toContain('PROJECT: BOQ Export Test');
    expect(csvContent).toContain('Work Description');
    expect(csvContent).toContain('RCC Structure');
    expect(csvContent).toContain('MATERIAL QUANTITY ESTIMATION BREAKDOWN');
    expect(csvContent).toContain('COST ROLLUP SUMMARY');
    expect(csvContent).toContain('GRAND ESTIMATED TOTAL');
    expect(csvContent).toContain('DISCLAIMER');
  });

  it('converts a BOQ project directly into an active marketplace Job Posting', () => {
    const measurements = computeMeasurements(30, 40, 10, 'FEET', 3, 1);
    const estimate = generateFullProjectEstimate(
      'usr_test',
      'Amit Gupta',
      'Turnkey Villa Construction',
      'NEW_HOUSE',
      measurements
    );

    const job = boqService.convertBOQToJob(estimate, 'Sector 14');

    expect(job.id).toBeDefined();
    expect(job.title).toContain('Turnkey Villa Construction');
    expect(job.status).toBe('OPEN');
    expect(job.location.sector).toBe('Sector 14');
    expect(job.budgetAmount).toBe(estimate.summary.labourCost);
  });
});

