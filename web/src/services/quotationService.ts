import { Quotation, QuotationStatus } from '../../../shared/types/jobs';

const QUOTATIONS_STORAGE_KEY = 'smart_kaam_quotations';

// Initial competing quotations in Faridabad
const INITIAL_FARIDABAD_QUOTATIONS: Quotation[] = [
  {
    id: 'quote_001',
    quotationNumber: 'SK-QT-2026-001',
    jobId: 'job_faridabad_01',
    customerId: 'usr_customer_amit',
    workerId: 'wkr_rajesh_mason',
    workerName: 'Rajesh Mistri (राजेश)',
    workerRole: 'Senior Mason / Raj Mistri',
    workerRating: 4.9,
    workerExperienceYears: 15,
    workerDistanceKm: 1.2,
    workDescription: 'Complete boundary wall 60 Rft and 2nd floor room construction (brickwork, lintel beam, 2 coats cement plaster).',
    skills: ['Brick Wall Construction', 'Cement Plastering', 'RCC Slab Casting'],
    labourCharges: 21600,      // 2 workers × 12 days @ ₹900
    materialCharges: 0,        // Customer supplies cement/sand/bricks
    additionalCharges: 1200,   // Scaffolding / Shuttering support
    totalAmount: 22800,
    estimatedDurationDays: 12,
    validityDate: '2026-03-31',
    termsAndConditions: [
      'Customer will provide water, electricity and raw building materials on site.',
      'Daily 8-hour shift (9 AM to 5 PM with 1-hour lunch break).',
      'Direct payment: 20% advance upon site layout, balance weekly against completed milestones.'
    ],
    status: 'PENDING',
    createdAt: '2026-03-02T11:00:00Z'
  },
  {
    id: 'quote_002',
    quotationNumber: 'SK-QT-2026-002',
    jobId: 'job_faridabad_01',
    customerId: 'usr_customer_amit',
    workerId: 'wkr_sharma_contractor',
    workerName: 'Sharma Builders & Construction (शर्मा ठेकेदार)',
    workerRole: 'Turnkey Contractor',
    workerRating: 5.0,
    workerExperienceYears: 18,
    workerDistanceKm: 1.8,
    workDescription: 'Turnkey boundary wall construction with mechanized mortar mixer, laser leveling, and certified safety supervision.',
    skills: ['Labour Rate House Construction', 'Turnkey Construction'],
    labourCharges: 24000,
    materialCharges: 0,
    additionalCharges: 0,
    totalAmount: 24000,
    estimatedDurationDays: 10,
    validityDate: '2026-03-25',
    termsAndConditions: [
      'Work guaranteed with 1-year structural workmanship warranty.',
      'Includes 1 master mason + 2 helpers and site supervisor.',
      'Payment terms: 25% advance, 50% on brickwork completion, 25% post-curing and final plaster inspection.'
    ],
    status: 'PENDING',
    createdAt: '2026-03-02T15:20:00Z'
  },
  {
    id: 'quote_003',
    quotationNumber: 'SK-QT-2026-003',
    jobId: 'job_faridabad_01',
    customerId: 'usr_customer_amit',
    workerId: 'wkr_dinesh_mason',
    workerName: 'Dinesh Kumar Mason (दिनेश मिस्त्री)',
    workerRole: 'Mason',
    workerRating: 4.7,
    workerExperienceYears: 9,
    workerDistanceKm: 3.1,
    workDescription: 'Standard brickwork and wall plaster with 1 helper.',
    skills: ['Brick Wall Construction', 'Cement Plastering'],
    labourCharges: 19200,      // Budget proposal
    materialCharges: 0,
    additionalCharges: 800,
    totalAmount: 20000,
    estimatedDurationDays: 14,
    validityDate: '2026-03-28',
    termsAndConditions: [
      'Customer to arrange scaffolding pipes.',
      'Direct payment via Cash or UPI at end of every 3 days.'
    ],
    status: 'PENDING',
    createdAt: '2026-03-03T10:00:00Z'
  }
];

class QuotationService {
  private quotations: Quotation[] = [];
  private listeners: (() => void)[] = [];

  constructor() {
    this.loadState();
  }

  private loadState() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const stored = localStorage.getItem(QUOTATIONS_STORAGE_KEY);
        this.quotations = stored ? JSON.parse(stored) : [...INITIAL_FARIDABAD_QUOTATIONS];
      } else {
        this.quotations = [...INITIAL_FARIDABAD_QUOTATIONS];
      }
    } catch (e) {
      this.quotations = [...INITIAL_FARIDABAD_QUOTATIONS];
    }
  }

  private saveState() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(QUOTATIONS_STORAGE_KEY, JSON.stringify(this.quotations));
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

  public getAllQuotations(): Quotation[] {
    return [...this.quotations];
  }

  public getQuotationsForJob(jobId: string): Quotation[] {
    return this.quotations.filter((q) => q.jobId === jobId);
  }

  public getQuotationById(id: string): Quotation | undefined {
    return this.quotations.find((q) => q.id === id);
  }

  /**
   * Worker generates and submits a detailed quotation
   */
  public createQuotation(
    quoteData: Omit<Quotation, 'id' | 'quotationNumber' | 'createdAt' | 'status' | 'totalAmount'> & { totalAmount?: number }
  ): Quotation {
    const count = this.quotations.length + 1;
    const quotationNumber = `SK-QT-2026-${count.toString().padStart(3, '0')}`;
    
    const newQuotation: Quotation = {
      ...quoteData,
      id: `quote_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      quotationNumber,
      totalAmount: quoteData.labourCharges + quoteData.materialCharges + quoteData.additionalCharges,
      status: 'PENDING',
      createdAt: new Date().toISOString()
    };

    this.quotations.unshift(newQuotation);
    this.saveState();
    return newQuotation;
  }

  /**
   * Accept a quotation.
   * Business rule enforcement:
   * "Only one quotation should become the confirmed agreement for the same job unless the customer intentionally divides the work."
   * Other pending quotations for the same job are automatically closed / rejected.
   */
  public acceptQuotation(quotationId: string): { accepted: Quotation; closedOthersCount: number } {
    const targetQuote = this.quotations.find((q) => q.id === quotationId);
    if (!targetQuote) {
      throw new Error(`Quotation ${quotationId} not found.`);
    }

    targetQuote.status = 'ACCEPTED';
    targetQuote.reviewedAt = new Date().toISOString();

    let closedOthersCount = 0;
    if (targetQuote.jobId) {
      this.quotations.forEach((q) => {
        if (q.jobId === targetQuote.jobId && q.id !== quotationId && q.status === 'PENDING') {
          q.status = 'REJECTED';
          q.reviewedAt = new Date().toISOString();
          closedOthersCount++;
        }
      });
    }

    this.saveState();
    return { accepted: targetQuote, closedOthersCount };
  }

  public rejectQuotation(quotationId: string) {
    const targetQuote = this.quotations.find((q) => q.id === quotationId);
    if (targetQuote) {
      targetQuote.status = 'REJECTED';
      targetQuote.reviewedAt = new Date().toISOString();
      this.saveState();
    }
  }

  public requestRevision(quotationId: string, _notes?: string) {
    const targetQuote = this.quotations.find((q) => q.id === quotationId);
    if (targetQuote) {
      targetQuote.status = 'REVISION_REQUESTED';
      targetQuote.reviewedAt = new Date().toISOString();
      this.saveState();
    }
  }
}

export const quotationService = new QuotationService();
