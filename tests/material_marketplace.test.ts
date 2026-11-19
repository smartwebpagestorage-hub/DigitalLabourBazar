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

  it('supports adding and editing material products with photo URL', async () => {
    const newProd = {
      id: `prod_test_${Date.now()}`,
      supplierId: 'sup_test_01',
      supplierName: 'Test Steel Supplier',
      supplierPhone: '+919811223344',
      supplierWhatsapp: '919811223344',
      name: 'Kamdhenu Nxt 550D TMT Bar',
      nameHi: 'कामधेनु नेक्स्ट सरिया',
      category: 'STEEL' as const,
      brand: 'Kamdhenu',
      specification: 'Fe 550D earthquake resistant',
      pricePerUnit: 64,
      unit: 'Per Kg',
      minOrderQuantity: 500,
      inStock: true,
      deliveryTimeDays: 1,
      imageUrl: 'data:image/jpeg;base64,samplebase64data'
    };

    await materialMarketplaceService.addProduct(newProd);
    const fetched = materialMarketplaceService.getAllProducts().find((p) => p.id === newProd.id);
    expect(fetched).toBeDefined();
    expect(fetched?.imageUrl).toBe('data:image/jpeg;base64,samplebase64data');

    // Update product
    await materialMarketplaceService.updateProduct(newProd.id, { pricePerUnit: 66, brand: 'Kamdhenu Pro' });
    const updated = materialMarketplaceService.getAllProducts().find((p) => p.id === newProd.id);
    expect(updated?.pricePerUnit).toBe(66);
    expect(updated?.brand).toBe('Kamdhenu Pro');

    // Clean up
    await materialMarketplaceService.deleteProduct(newProd.id);
    const deleted = materialMarketplaceService.getAllProducts().find((p) => p.id === newProd.id);
    expect(deleted).toBeUndefined();
  });

  it('supports registering and editing suppliers with shop signboard photo', async () => {
    const newSupplier = {
      id: `sup_test_${Date.now()}`,
      businessName: 'Haryana Hardware & Sanitary Mart',
      ownerName: 'Kuldeep Singh',
      phone: '+919811998877',
      whatsapp: '919811998877',
      city: 'Faridabad',
      sector: 'Sector 16',
      address: 'Shop 12, Main Huda Market',
      rating: 4.8,
      verified: true,
      deliveryRadiusKm: 20,
      minOrderValue: 3000,
      deliveryCharges: 250,
      categoriesSupplied: ['PLUMBING' as const, 'HARDWARE_WOOD' as const],
      signboardUrl: 'data:image/png;base64,sampleSignboardImage'
    };

    await materialMarketplaceService.addSupplier(newSupplier);
    const fetched = materialMarketplaceService.getSupplierById(newSupplier.id);
    expect(fetched).toBeDefined();
    expect(fetched?.signboardUrl).toBe('data:image/png;base64,sampleSignboardImage');

    // Update supplier
    await materialMarketplaceService.updateSupplier(newSupplier.id, { deliveryRadiusKm: 25, rating: 5.0 });
    const updated = materialMarketplaceService.getSupplierById(newSupplier.id);
    expect(updated?.deliveryRadiusKm).toBe(25);
    expect(updated?.rating).toBe(5.0);

    // Delete supplier
    await materialMarketplaceService.deleteSupplier(newSupplier.id);
    const deleted = materialMarketplaceService.getSupplierById(newSupplier.id);
    expect(deleted).toBeUndefined();
  });

  it('supports wiping all mock materials and re-seeding demo data', async () => {
    // Clear all
    await materialMarketplaceService.clearAllMockData();
    expect(materialMarketplaceService.getAllProducts().length).toBe(0);
    expect(materialMarketplaceService.getAllSuppliers().length).toBe(0);

    // Re-seed demo
    await materialMarketplaceService.seedDemoData();
    expect(materialMarketplaceService.getAllProducts().length).toBeGreaterThan(0);
    expect(materialMarketplaceService.getAllSuppliers().length).toBeGreaterThan(0);
  });
});

