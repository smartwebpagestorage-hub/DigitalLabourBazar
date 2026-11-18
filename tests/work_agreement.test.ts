import { describe, it, expect } from 'vitest';
import { agreementService } from '../web/src/services/agreementService';
import { Quotation } from '../shared/types/jobs';

describe('SMART KAAM - Digital Work Agreements & Project Milestone Management (Phase 5)', () => {
  it('loads initial active Faridabad agreements with milestones and daily logs', () => {
    const agreements = agreementService.getAllAgreements();
    expect(agreements.length).toBeGreaterThanOrEqual(1);

    const first = agreements[0];
    expect(first.agreementNumber).toMatch(/^SK-AGR-2026-/);
    expect(first.siteAddress.city).toBe('Faridabad');
    expect(first.siteAddress.sector).toBe('Sector 15');
    expect(first.milestones.length).toBe(4);
    expect(first.status).toBe('ACTIVE');

    const logs = agreementService.getDailyLogsForAgreement(first.id);
    expect(logs.length).toBeGreaterThanOrEqual(1);
    expect(logs[0].workersPresent).toBe(3);
  });

  it('creates a formal work agreement from an accepted quotation with 3 milestones', () => {
    const mockQuote: Quotation = {
      id: 'quote_test_01',
      quotationNumber: 'SK-QT-2026-099',
      jobId: 'job_test_01',
      customerId: 'usr_customer_amit',
      workerId: 'wkr_test_mason',
      workerName: 'Dinesh Mason',
      workerRole: 'Mason',
      workerRating: 4.8,
      workerExperienceYears: 8,
      workerDistanceKm: 2.5,
      workDescription: 'Boundary wall construction and plastering in Sector 14',
      skills: ['Masonry', 'Plastering'],
      labourCharges: 18000,
      materialCharges: 0,
      additionalCharges: 1000,
      totalAmount: 19000,
      estimatedDurationDays: 10,
      validityDate: '2026-04-01',
      termsAndConditions: ['Direct settlement on each milestone', '0% commission'],
      status: 'ACCEPTED',
      createdAt: new Date().toISOString()
    };

    const newAgreement = agreementService.createAgreementFromQuotation(
      mockQuote,
      'Sector 14, Faridabad',
      { sector: 'Sector 14', city: 'Faridabad', locality: 'Main Road', pinCode: '121007' },
      '2026-03-10'
    );

    expect(newAgreement.id).toBeDefined();
    expect(newAgreement.totalAgreedAmount).toBe(19000);
    expect(newAgreement.milestones.length).toBe(3);
    expect(newAgreement.status).toBe('PENDING_SIGNATURE');

    // Total of milestones equals total agreed amount
    const milestoneSum = newAgreement.milestones.reduce((sum, m) => sum + m.amount, 0);
    expect(milestoneSum).toBe(19000);
  });

  it('handles dual digital signatures: customer signs, then worker signs, activating the agreement', () => {
    const agreements = agreementService.getAllAgreements();
    const target = agreements[0];

    // Customer signs
    const custSigned = agreementService.signByCustomer(target.id);
    expect(custSigned.customerSignedAt).toBeDefined();

    // Worker signs
    const workerSigned = agreementService.signByWorker(target.id);
    expect(workerSigned.workerSignedAt).toBeDefined();
    expect(workerSigned.status).toBe('ACTIVE');
  });

  it('progresses milestone: worker submits completion proof, customer verifies and records direct payment', () => {
    const agreement = agreementService.getAllAgreements()[0];
    const inProgressMilestone = agreement.milestones.find((m) => m.status === 'IN_PROGRESS');

    if (inProgressMilestone) {
      // Worker submits completion with photo
      const proofPhoto = 'https://images.unsplash.com/photo-1541888946425-d0fbb1861564';
      agreementService.submitMilestoneCompletion(
        agreement.id,
        inProgressMilestone.id,
        [proofPhoto]
      );

      let updated = agreementService.getAgreementById(agreement.id);
      let ms = updated?.milestones.find((m) => m.id === inProgressMilestone.id);
      expect(ms?.status).toBe('COMPLETED');
      expect(ms?.completionPhotos.length).toBe(1);

      // Customer verifies and records payment
      agreementService.verifyMilestoneAndRecordPayment(agreement.id, inProgressMilestone.id);

      updated = agreementService.getAgreementById(agreement.id);
      ms = updated?.milestones.find((m) => m.id === inProgressMilestone.id);
      expect(ms?.status).toBe('VERIFIED');
      expect(ms?.isDirectPaid).toBe(true);
    }
  });

  it('adds daily site work log with attendance and task list', () => {
    const agreement = agreementService.getAllAgreements()[0];

    const log = agreementService.addDailyLog(
      agreement.id,
      'Lintel beam reinforcement and wooden shuttering fixed.',
      ['Shuttering 40 Rft', 'Rebar Binding', 'Site cleaning'],
      4,
      []
    );

    expect(log.id).toBeDefined();
    expect(log.workersPresent).toBe(4);
    expect(log.tasksCompleted.length).toBe(3);

    const logs = agreementService.getDailyLogsForAgreement(agreement.id);
    expect(logs.some((l) => l.id === log.id)).toBe(true);
  });
});

