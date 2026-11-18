import { describe, it, expect } from 'vitest';
import { adminService } from '../web/src/services/adminService';

describe('SMART KAAM - Worker KYC & Admin Verification (Phase 8 / Section 18)', () => {
  it('loads pending worker verification requests with document details', () => {
    const pending = adminService.getVerificationRequests('PENDING');
    expect(pending.length).toBeGreaterThanOrEqual(2);

    const first = pending[0];
    expect(first.userId).toBeDefined();
    expect(first.userName).toBeDefined();
    expect(first.city).toBe('Faridabad');
    expect(['AADHAAR', 'TRADE_CERTIFICATE', 'VOTER_ID']).toContain(first.documentType);
  });

  it('approves a worker verification request and grants Blue Tick verified status', () => {
    const pendingList = adminService.getVerificationRequests('PENDING');
    const target = pendingList[0];

    const approved = adminService.approveVerification(target.id, 'SuperAdmin_Faridabad');
    expect(approved.status).toBe('APPROVED');
    expect(approved.verifiedBy).toBe('SuperAdmin_Faridabad');
    expect(approved.verifiedAt).toBeDefined();

    // Verify it is no longer pending
    const remainingPending = adminService.getVerificationRequests('PENDING');
    expect(remainingPending.some((v) => v.id === target.id)).toBe(false);
  });

  it('rejects a worker verification request and stores feedback reason', () => {
    const pendingList = adminService.getVerificationRequests('PENDING');
    const target = pendingList[0];

    const rejected = adminService.rejectVerification(
      target.id, 
      'Aadhaar photo is blurry. Please upload clear scan.',
      'SuperAdmin_Faridabad'
    );

    expect(rejected.status).toBe('REJECTED');
    expect(rejected.rejectionReason).toContain('blurry');
    expect(rejected.verifiedBy).toBe('SuperAdmin_Faridabad');
  });

  it('accurately computes dashboard metrics for pending verifications', () => {
    const metrics = adminService.getDashboardMetrics();
    expect(metrics.totalUsers).toBeGreaterThan(1000);
    expect(metrics.pendingVerifications).toBeGreaterThanOrEqual(0);
    expect(metrics.activeCities).toBeGreaterThanOrEqual(4);
  });
});

