import { CompleteProjectEstimate, BOQProjectType, MeasurementInput } from '../../../shared/types/boq';
import { generateFullProjectEstimate, computeMeasurements } from '../../../shared/utils/boqCalculator';
import { jobsService } from './jobsService';
import { LAUNCH_CITY } from '../../../shared/constants/locations';
import { encodeGeohash } from '../../../shared/utils/geo';
import { JobPost } from '../../../shared/types/jobs';

const BOQ_STORAGE_KEY = 'smart_kaam_boq_estimates';

class BOQService {
  private estimates: CompleteProjectEstimate[] = [];
  private listeners: (() => void)[] = [];

  constructor() {
    this.loadState();
  }

  private loadState() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const stored = localStorage.getItem(BOQ_STORAGE_KEY);
        if (stored) {
          this.estimates = JSON.parse(stored);
        } else {
          this.seedInitialEstimate();
        }
      } else {
        this.seedInitialEstimate();
      }
    } catch (e) {
      this.seedInitialEstimate();
    }
  }

  private seedInitialEstimate() {
    const defaultMeasurements = computeMeasurements(30, 40, 10, 'FEET', 3, 1); // 1200 sq ft plot
    const initial = generateFullProjectEstimate(
      'usr_customer_amit',
      'Amit Gupta (अमित गुप्ता)',
      'Ground Floor Construction (1200 Sq Ft) - Sector 15',
      'NEW_HOUSE',
      defaultMeasurements,
      5,
      0,
      'en'
    );
    this.estimates = [initial];
  }

  private saveState() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(BOQ_STORAGE_KEY, JSON.stringify(this.estimates));
      }
      this.notifyListeners();
    } catch (e) {
      this.notifyListeners();
    }
  }

  private notifyListeners() {
    this.listeners.forEach((l) => l());
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  public getAllEstimates(): CompleteProjectEstimate[] {
    return [...this.estimates];
  }

  public getEstimateById(id: string): CompleteProjectEstimate | undefined {
    return this.estimates.find((e) => e.id === id);
  }

  public createEstimate(
    customerId: string,
    customerName: string,
    title: string,
    projectType: BOQProjectType,
    measurements: MeasurementInput,
    contingencyPercent: number = 5,
    taxPercent: number = 0,
    language: 'en' | 'hi' = 'en'
  ): CompleteProjectEstimate {
    const estimate = generateFullProjectEstimate(
      customerId,
      customerName,
      title,
      projectType,
      measurements,
      contingencyPercent,
      taxPercent,
      language
    );

    this.estimates.unshift(estimate);
    this.saveState();
    return estimate;
  }

  public deleteEstimate(id: string) {
    this.estimates = this.estimates.filter((e) => e.id !== id);
    this.saveState();
  }

  /**
   * Generates CSV format for Excel export of the Bill of Quantities (BOQ)
   */
  public generateBOQCSV(estimate: CompleteProjectEstimate): string {
    const headers = [
      'Item No',
      'Work Description',
      'Category',
      'Quantity',
      'Unit',
      'Material Rate (INR)',
      'Labour Rate (INR)',
      'Material Total (INR)',
      'Labour Total (INR)',
      'Other Charges (INR)',
      'Item Total (INR)'
    ];

    const rows = estimate.boqItems.map((item) => [
      item.itemNo,
      `"${item.description.replace(/"/g, '""')}"`,
      item.category,
      item.quantity,
      item.unit,
      item.materialRate,
      item.labourRate,
      item.materialTotal,
      item.labourTotal,
      item.otherCharges,
      item.itemTotal
    ]);

    // Material summary section
    const materialSummaryHeader = ['', '', '', '', '', '', '', '', '', '', ''];
    const matRowsHeader = ['MATERIAL QUANTITY ESTIMATION BREAKDOWN', '', '', '', '', '', '', '', '', '', ''];
    const matSubHeader = ['Material Name', 'Category', 'Quantity', 'Unit', 'Estimated Unit Rate', 'Total Cost', 'Wastage %', '', '', '', ''];
    const matRows = estimate.materialEstimates.map((mat) => [
      `"${mat.materialNameEn}"`,
      mat.category,
      mat.estimatedQuantity,
      mat.unit,
      mat.unitRate,
      mat.totalCost,
      `${mat.wastagePercentage}%`,
      '', '', '', ''
    ]);

    // Grand summary
    const summaryRows = [
      ['', '', '', '', '', '', '', '', '', '', ''],
      ['COST ROLLUP SUMMARY', '', '', '', '', '', '', '', '', '', ''],
      ['Total Material Cost', `INR ${estimate.summary.materialCost}`, '', '', '', '', '', '', '', '', ''],
      ['Total Labour Cost', `INR ${estimate.summary.labourCost}`, '', '', '', '', '', '', '', '', ''],
      ['Equipment & Scaffolding', `INR ${estimate.summary.equipmentCost}`, '', '', '', '', '', '', '', '', ''],
      ['Transportation Charges', `INR ${estimate.summary.transportCost}`, '', '', '', '', '', '', '', '', ''],
      ['Wastage Allowance (Estimated)', `INR ${estimate.summary.wastageCost}`, '', '', '', '', '', '', '', '', ''],
      ['Contingency Buffer', `INR ${estimate.summary.contingencyCost}`, '', '', '', '', '', '', '', '', ''],
      ['GRAND ESTIMATED TOTAL', `INR ${estimate.summary.grandTotal}`, '', '', '', '', '', '', '', '', ''],
      ['DISCLAIMER', `"${estimate.disclaimer}"`, '', '', '', '', '', '', '', '', '']
    ];

    const csvContent = [
      `"PROJECT: ${estimate.projectTitle}"`,
      `"Client: ${estimate.customerName}"`,
      `"Built-up Area: ${estimate.measurements.builtUpAreaSqFt} Sq Ft (${estimate.measurements.builtUpAreaSqMtr} Sq Mtr)"`,
      `"Date: ${new Date(estimate.createdAt).toLocaleDateString()}"`,
      '',
      headers.join(','),
      ...rows.map((r) => r.join(',')),
      ...materialSummaryHeader.join(','),
      matRowsHeader.join(','),
      matSubHeader.join(','),
      ...matRows.map((r) => r.join(',')),
      ...summaryRows.map((r) => r.join(','))
    ].join('\n');

    return csvContent;
  }

  /**
   * Converts a BOQ Estimate directly into an active job requirement on the Marketplace!
   */
  public convertBOQToJob(estimate: CompleteProjectEstimate, sector: string = 'Sector 15'): JobPost {
    const lat = 28.4089;
    const lng = 77.3178;

    return jobsService.createJob({
      customerId: estimate.customerId,
      customerName: estimate.customerName,
      title: `${estimate.projectTitle} (BOQ Generated)`,
      description: `Complete BOQ project (${estimate.boqItems.length} work items, ${estimate.measurements.builtUpAreaSqFt} Sq Ft built-up). Estimated Labour: ₹${estimate.summary.labourCost.toLocaleString('en-IN')}, Material: ₹${estimate.summary.materialCost.toLocaleString('en-IN')}.`,
      primaryRole: estimate.projectType === 'PAINTING' ? 'PAINTER' : estimate.projectType === 'FLOORING' ? 'TILE_MARBLE' : 'CONTRACTOR',
      categoryId: estimate.projectType === 'PAINTING' ? 'painting' : estimate.projectType === 'FLOORING' ? 'tiling_marble' : 'turnkey_construction',
      skillsRequired: ['Turnkey Construction', 'Labour Rate House Construction', 'RCC Slab Casting', 'Brick Wall Construction'],
      location: {
        state: 'Haryana',
        district: 'Faridabad',
        city: 'Faridabad',
        sector,
        locality: 'Faridabad Central Project Site',
        pinCode: '121007',
        geohash: encodeGeohash(lat, lng),
        coordinates: { latitude: lat, longitude: lng },
        addressConfidential: true
      },
      budgetType: 'FIXED',
      budgetAmount: estimate.summary.labourCost,
      durationDays: Math.max(15, Math.round(estimate.measurements.builtUpAreaSqFt / 40)),
      workersNeeded: Math.max(4, Math.round(estimate.measurements.builtUpAreaSqFt / 250)),
      expectedStartDate: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0]
    });
  }
}

export const boqService = new BOQService();

