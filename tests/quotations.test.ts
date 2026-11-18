import { describe, it, expect } from 'vitest';
import { quotationService } from '../web/src/services/quotationService';

describe('SMART KAAM - Quotation Service & Single-Winner Award (Phase 3)', () => {
  it('loads initial competing quotations for Faridabad jobs', () => {
    const quotes = quotationService.getQuotationsForJob('job_faridabad_01');
    expect(quotes.length).toBeGreaterThanOrEqual(2);

    const first = quotes[0];
    expect(first.quotationNumber).toBeDefined();
    expect(first.labourCharges).toBeGreaterThan(0);
    expect(first.totalAmount).toBe(first.labourCharges + first.materialCharges + first.additionalCharges);
    expect(first.termsAndConditions.length).toBeGreaterThan(0);
  });

  it('generates a new quotation with auto-generated quotationNumber and total calculation', () => {
    const newQuote = quotationService.createQuotation({
      jobId: 'job_faridabad_01',
      customerId: 'usr_customer_amit',
      workerId: 'wkr_kailash_painter',
      workerName: 'Kailash Painters',
      workerRole: 'Painter',
      workerRating: 4.6,
      workerExperienceYears: 7,
      workerDistanceKm: 2.4,
      workDescription: '2 coats tractor emulsion with primer and putty touching',
      skills: ['Wall Painting', 'Waterproof Exterior Paint'],
      labourCharges: 14000,
      materialCharges: 0,
      additionalCharges: 1000,
      estimatedDurationDays: 6,
      validityDate: '2026-03-30',
      termsAndConditions: ['Direct payment weekly']
    });

    expect(newQuote.id).toBeDefined();
    expect(newQuote.quotationNumber).toMatch(/^SK-QT-2026-/);
    expect(newQuote.totalAmount).toBe(15000); // 14000 + 0 + 1000
    expect(newQuote.status).toBe('PENDING');
  });

  it('enforces single-winner constraint: accepting one quotation awards it and rejects competing quotes for the same job', () => {
    // We create a fresh job context with 3 pending quotations
    const jobId = 'job_test_award_' + Date.now();
    const q1 = quotationService.createQuotation({
      jobId,
      customerId: 'cust_single_winner',
      workerId: 'wkr_1',
      workerName: 'Worker 1',
      workerRole: 'Mason',
      workerRating: 4.8,
      workerExperienceYears: 10,
      workerDistanceKm: 2,
      workDescription: 'Work 1',
      skills: ['Masonry'],
      labourCharges: 10000,
      materialCharges: 0,
      additionalCharges: 0,
      estimatedDurationDays: 5,
      validityDate: '2026-04-01',
      termsAndConditions: []
    });

    const q2 = quotationService.createQuotation({
      jobId,
      customerId: 'cust_single_winner',
      workerId: 'wkr_2',
      workerName: 'Worker 2',
      workerRole: 'Mason',
      workerRating: 4.5,
      workerExperienceYears: 6,
      workerDistanceKm: 3,
      workDescription: 'Work 2',
      skills: ['Masonry'],
      labourCharges: 12000,
      materialCharges: 0,
      additionalCharges: 0,
      estimatedDurationDays: 6,
      validityDate: '2026-04-01',
      termsAndConditions: []
    });

    const q3 = quotationService.createQuotation({
      jobId,
      customerId: 'cust_single_winner',
      workerId: 'wkr_3',
      workerName: 'Worker 3',
      workerRole: 'Mason',
      workerRating: 4.9,
      workerExperienceYears: 12,
      workerDistanceKm: 1.5,
      workDescription: 'Work 3',
      skills: ['Masonry'],
      labourCharges: 9500,
      materialCharges: 0,
      additionalCharges: 0,
      estimatedDurationDays: 4,
      validityDate: '2026-04-01',
      termsAndConditions: []
    });

    // Accept q3 (best price & fastest)
    const result = quotationService.acceptQuotation(q3.id);
    expect(result.accepted.id).toBe(q3.id);
    expect(result.accepted.status).toBe('ACCEPTED');
    expect(result.closedOthersCount).toBe(2); // q1 and q2 are closed!

    // Verify q1 and q2 are REJECTED
    const updatedQ1 = quotationService.getQuotationById(q1.id);
    const updatedQ2 = quotationService.getQuotationById(q2.id);
    const updatedQ3 = quotationService.getQuotationById(q3.id);

    expect(updatedQ3?.status).toBe('ACCEPTED');
    expect(updatedQ1?.status).toBe('REJECTED');
    expect(updatedQ2?.status).toBe('REJECTED');
  });

  it('allows requesting revision on a quotation', () => {
    const quotes = quotationService.getQuotationsForJob('job_faridabad_02');
    if (quotes.length > 0) {
      const q = quotes[0];
      quotationService.requestRevision(q.id, 'Please reduce timeline');
      const updated = quotationService.getQuotationById(q.id);
      expect(updated?.status).toBe('REVISION_REQUESTED');
    }
  });
});

