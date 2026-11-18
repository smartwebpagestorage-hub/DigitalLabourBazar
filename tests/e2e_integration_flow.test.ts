import { describe, it, expect } from 'vitest';
import { categoriesService } from '../web/src/services/categoriesService';
import { MASTER_RATE_UNITS } from '../shared/constants/categories';
import { jobsService } from '../web/src/services/jobsService';
import { quotationService } from '../web/src/services/quotationService';
import { agreementService } from '../web/src/services/agreementService';
import { ledgerService } from '../web/src/services/ledgerService';
import { monetizationService } from '../web/src/services/monetizationService';
import { adminService } from '../web/src/services/adminService';
import { encodeGeohash } from '../shared/utils/geo';

describe('SMART KAAM - Master End-to-End Construction Ecosystem Lifecycle (Phase 10 E2E)', () => {
  const TEST_AGREEMENT_ID = `agr_e2e_${Date.now()}`;
  const WORKER_ID = 'wkr_e2e_dinesh';
  const WORKER_NAME = 'Dinesh Raj Mistri (दिनेश राज मिस्त्री)';
  const CUSTOMER_ID = 'usr_e2e_amit';
  const CUSTOMER_NAME = 'Amit Gupta (अमित गुप्ता)';

  it('Step 1: Confirms Faridabad categories, supported rate units and multi-skill configurations', () => {
    const categories = categoriesService.getAllCategories();
    expect(categories.length).toBeGreaterThanOrEqual(8);

    const masonry = categoriesService.getCategoryById('masonry');
    expect(masonry).toBeDefined();
    expect(masonry?.skills.length).toBeGreaterThan(0);

    // Verify rate units
    expect(MASTER_RATE_UNITS.some((u) => u.code === 'PER_DAY')).toBe(true);
    expect(MASTER_RATE_UNITS.some((u) => u.code === 'PER_SQ_FT')).toBe(true);
  });

  it('Step 2: Customer creates a Job Posting in Faridabad Sector 15', () => {
    const newJob = jobsService.createJob({
      customerId: CUSTOMER_ID,
      customerName: CUSTOMER_NAME,
      title: 'Boundary Wall Construction & Floor Tiling (Sector 15)',
      description: 'Need experienced Raj Mistri for boundary wall brickwork and plastering.',
      primaryRole: 'MASON',
      categoryId: 'masonry',
      skillsRequired: ['Brick Wall Construction', 'Cement Plastering'],
      location: {
        state: 'Haryana',
        district: 'Faridabad',
        city: 'Faridabad',
        sector: 'Sector 15',
        locality: 'Pocket B',
        pinCode: '121007',
        geohash: encodeGeohash(28.4089, 77.3178),
        coordinates: { latitude: 28.4089, longitude: 77.3178 },
        addressConfidential: true
      },
      budgetType: 'FIXED',
      budgetAmount: 12000,
      durationDays: 5,
      workersNeeded: 2,
      expectedStartDate: '2026-03-20'
    });

    expect(newJob.id).toBeDefined();
    expect(newJob.status).toBe('OPEN');
    expect(newJob.location.city).toBe('Faridabad');

    // Nearby search finds the job within 5 km
    const nearby = jobsService.getNearbyJobs(28.4089, 77.3178, 5);
    expect(nearby.some((j) => j.id === newJob.id)).toBe(true);
  });

  it('Step 3: Competing workers submit Quotations and Customer accepts best offer', () => {
    // Competitor Quote
    const quote1 = quotationService.createQuotation({
      jobId: 'job_e2e_test',
      customerId: CUSTOMER_ID,
      workerId: 'wkr_competitor_99',
      workerName: 'Ramesh Contractor',
      workerRole: 'Contractor',
      workerRating: 4.2,
      workerExperienceYears: 5,
      workerDistanceKm: 4.5,
      workDescription: 'General boundary wall construction',
      skills: ['Masonry'],
      labourCharges: 14000,
      materialCharges: 0,
      additionalCharges: 1000,
      estimatedDurationDays: 6,
      validityDate: '2026-03-30',
      termsAndConditions: ['Advance 50% upfront']
    });

    // Worker Dinesh Quote
    const quoteDinesh = quotationService.createQuotation({
      jobId: 'job_e2e_test',
      customerId: CUSTOMER_ID,
      workerId: WORKER_ID,
      workerName: WORKER_NAME,
      workerRole: 'Senior Mason / Raj Mistri',
      workerRating: 4.9,
      workerExperienceYears: 12,
      workerDistanceKm: 1.5,
      workDescription: 'Boundary wall with cement mortar 1:6 and 12mm plaster finish',
      skills: ['Brick Wall Construction', 'Cement Plastering'],
      labourCharges: 11500,
      materialCharges: 0,
      additionalCharges: 500,
      estimatedDurationDays: 5,
      validityDate: '2026-03-30',
      termsAndConditions: ['Daily haziri tracking', 'Payment per completed milestone', '0% commission']
    });

    expect(quoteDinesh.totalAmount).toBe(12000);
    expect(quote1.status).toBe('PENDING');

    // Customer accepts Worker Dinesh's quotation
    const { accepted, closedOthersCount } = quotationService.acceptQuotation(quoteDinesh.id);
    expect(accepted.status).toBe('ACCEPTED');
    expect(closedOthersCount).toBe(1);

    // Verify competitor was automatically rejected to prevent double booking
    const compQuote = quotationService.getQuotationById(quote1.id);
    expect(compQuote?.status).toBe('REJECTED');
  });

  it('Step 4: Converts accepted Quotation into a Formal Digital Work Agreement with 3 Milestones', () => {
    const acceptedQuote = quotationService.getAllQuotations().find((q) => q.workerId === WORKER_ID);
    expect(acceptedQuote).toBeDefined();

    const agreement = agreementService.createAgreementFromQuotation(
      acceptedQuote!,
      'Plot 42, Pocket B, Sector 15, Faridabad',
      { sector: 'Sector 15', city: 'Faridabad', locality: 'Pocket B', pinCode: '121007' },
      '2026-03-20'
    );

    expect(agreement.agreementNumber).toMatch(/^SK-AGR-2026-/);
    expect(agreement.totalAgreedAmount).toBe(12000);
    expect(agreement.milestones.length).toBe(3);
    expect(agreement.siteAddress.city).toBe('Faridabad');

    // Milestone payment split checks
    const milestoneTotal = agreement.milestones.reduce((sum, m) => sum + m.amount, 0);
    expect(milestoneTotal).toBe(12000);
  });

  it('Step 5: Records site Haziri attendance across multiple days with overtime', () => {
    // Day 1: Full Day Present (900 base, 0 OT)
    const day1 = ledgerService.recordAttendance({
      agreementId: TEST_AGREEMENT_ID,
      workerId: WORKER_ID,
      workerName: WORKER_NAME,
      workerRole: 'Senior Mason',
      date: '2026-03-20',
      status: 'PRESENT',
      overtimeHours: 0,
      dailyRate: 900,
      overtimeRate: 150,
      notes: 'Site setup and trench excavation'
    });
    expect(day1.calculatedDailyWage).toBe(900);

    // Day 2: Full Day + 2 hours Overtime (900 + 2*150 = 1200)
    const day2 = ledgerService.recordAttendance({
      agreementId: TEST_AGREEMENT_ID,
      workerId: WORKER_ID,
      workerName: WORKER_NAME,
      workerRole: 'Senior Mason',
      date: '2026-03-21',
      status: 'PRESENT',
      overtimeHours: 2,
      dailyRate: 900,
      overtimeRate: 150,
      notes: 'Foundation brick laying with 2 hours evening OT'
    });
    expect(day2.calculatedDailyWage).toBe(1200);

    // Day 3: Half Day (0.5 * 900 = 450)
    const day3 = ledgerService.recordAttendance({
      agreementId: TEST_AGREEMENT_ID,
      workerId: WORKER_ID,
      workerName: WORKER_NAME,
      workerRole: 'Senior Mason',
      date: '2026-03-22',
      status: 'HALF_DAY',
      overtimeHours: 0,
      dailyRate: 900,
      overtimeRate: 150,
      notes: 'Rains halted work post lunch'
    });
    expect(day3.calculatedDailyWage).toBe(450);
  });

  it('Step 6: Records Cash Advance (Peshgi) and computes exact Khata Ledger Balance', () => {
    // Customer pays ₹1,000 cash advance
    const advance = ledgerService.recordAdvancePayment({
      agreementId: TEST_AGREEMENT_ID,
      customerId: CUSTOMER_ID,
      workerId: WORKER_ID,
      workerName: WORKER_NAME,
      amount: 1000,
      paymentDate: '2026-03-21',
      paymentMode: 'CASH',
      referenceNumber: 'CASH-ADV-E2E-01',
      notes: 'Advance for tool sharpening & food'
    });
    expect(advance.amount).toBe(1000);

    // Ledger Summary Calculation:
    // Total Earned = 900 + 1200 + 450 = 2550
    // Total Advance = 1000
    // Net Balance Payable = 2550 - 1000 = 1550
    const summaries = ledgerService.getWorkerLedgerSummaries(TEST_AGREEMENT_ID);
    const dineshSummary = summaries.find((s) => s.workerId === WORKER_ID);

    expect(dineshSummary).toBeDefined();
    expect(dineshSummary?.presentDays).toBe(2);
    expect(dineshSummary?.halfDays).toBe(1);
    expect(dineshSummary?.totalWorkDays).toBe(2.5); // 2 + 0.5
    expect(dineshSummary?.overtimeHours).toBe(2);
    expect(dineshSummary?.totalWagesEarned).toBe(2550);
    expect(dineshSummary?.totalAdvancePaid).toBe(1000);
    expect(dineshSummary?.netBalancePayable).toBe(1550);
  });

  it('Step 7: Customer settles Net Balance via Direct UPI Payment Receipt (0% Commission)', () => {
    const receipt = ledgerService.recordDirectPayment({
      agreementId: TEST_AGREEMENT_ID,
      customerId: CUSTOMER_ID,
      customerName: CUSTOMER_NAME,
      workerId: WORKER_ID,
      workerName: WORKER_NAME,
      workerRole: 'Senior Mason / Raj Mistri',
      amount: 1550,
      paymentMode: 'DIRECT_UPI',
      transactionReference: 'UPI/2026032298451',
      purpose: 'Settlement for 2.5 days labor + 2 hrs OT minus 1000 advance',
      receiptDate: '2026-03-22T19:00:00Z'
    });

    expect(receipt.receiptNumber).toMatch(/^SK-RCP-2026-/);
    expect(receipt.amount).toBe(1550);
    expect(receipt.paymentMode).toBe('DIRECT_UPI');
  });

  it('Step 8: Generates Haziri CSV Register export for audit and records keeping', () => {
    const csv = ledgerService.generateHaziriCSV(TEST_AGREEMENT_ID);
    expect(csv).toContain('LABOUR BAZAR - WORKER HAZIRI & WAGE REGISTER');
    expect(csv).toContain(WORKER_NAME);
    expect(csv).toContain('1550'); // Net balance payable
    expect(csv).toContain('2550'); // Total wages earned
    expect(csv).toContain('1000'); // Advance deducted
  });

  it('Step 9: Worker subscribes to Silver Pro Plan; Platform computes 18% GST Compliance', () => {
    const sub = monetizationService.subscribeUser({
      userId: WORKER_ID,
      userName: WORKER_NAME,
      userRole: 'Senior Mason',
      planId: 'plan_silver',
      billingCycle: 'MONTHLY'
    });
    expect(sub.planId).toBe('plan_silver');
    expect(sub.tier).toBe('SILVER');
    expect(sub.status).toBe('ACTIVE');

    // Record the ₹299 revenue in Owner Accounting
    const rev = monetizationService.recordRevenue({
      source: 'SUBSCRIPTION',
      description: 'Silver Pro Worker Monthly Subscription - Faridabad NIT',
      amount: 299,
      paymentRef: 'UPI/SILVER-PRO-984'
    });

    // 18% GST Inclusive calculation: 299 * 18 / 118 = rounded to 46
    expect(rev.amount).toBe(299);
    expect(rev.gstRate).toBe(18);
    expect(rev.gstAmount).toBe(46);
    expect(rev.netAmount).toBe(253);
  });

  it('Step 10: Super Admin approves Worker KYC Blue Tick Verification', () => {
    const pendingRequests = adminService.getVerificationRequests('PENDING');
    const targetReq = pendingRequests[0];

    const approved = adminService.approveVerification(
      targetReq.id,
      'SuperAdmin_Faridabad'
    );

    expect(approved.status).toBe('APPROVED');
    expect(approved.verifiedBy).toBe('SuperAdmin_Faridabad');
    expect(approved.verifiedAt).toBeDefined();
  });
});
