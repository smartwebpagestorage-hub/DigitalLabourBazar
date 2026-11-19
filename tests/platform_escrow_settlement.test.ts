import { describe, it, expect, beforeEach } from 'vitest';
import { platformBankingService } from '../web/src/services/platformBankingService';

describe('SMART KAAM - Dual Payment Settlement & Escrow Commission System', () => {
  const ADMIN_EMAIL = 'admin@labourbazar.com';

  beforeEach(async () => {
    // Reset to default mode for test isolation
    await platformBankingService.toggleSettlementMode('ESCROW_COMMISSION', ADMIN_EMAIL);
    await platformBankingService.updateCommissionPercent(5, ADMIN_EMAIL);
  });

  it('initializes with ESCROW_COMMISSION mode and 5% platform commission', () => {
    const config = platformBankingService.getConfig();
    expect(config.settlementMode).toBe('ESCROW_COMMISSION');
    expect(config.platformCommissionPercent).toBe(5);
    expect(platformBankingService.getSettlementMode()).toBe('ESCROW_COMMISSION');
    expect(platformBankingService.getCommissionPercent()).toBe(5);
  });

  it('allows Super Admin to toggle settlement mode between Escrow and Direct settlement', async () => {
    // Toggle to Direct Worker Settlement
    const updated1 = await platformBankingService.toggleSettlementMode('DIRECT_WORKER_SETTLEMENT', ADMIN_EMAIL);
    expect(updated1.settlementMode).toBe('DIRECT_WORKER_SETTLEMENT');
    expect(platformBankingService.getSettlementMode()).toBe('DIRECT_WORKER_SETTLEMENT');

    // Toggle back to Escrow Commission
    const updated2 = await platformBankingService.toggleSettlementMode('ESCROW_COMMISSION', ADMIN_EMAIL);
    expect(updated2.settlementMode).toBe('ESCROW_COMMISSION');
    expect(platformBankingService.getSettlementMode()).toBe('ESCROW_COMMISSION');
  });

  it('allows Super Admin to update platform commission percentage', async () => {
    const updated = await platformBankingService.updateCommissionPercent(7.5, ADMIN_EMAIL);
    expect(updated.platformCommissionPercent).toBe(7.5);
    expect(platformBankingService.getCommissionPercent()).toBe(7.5);
  });

  it('records advance payment in Escrow with automated commission and net worker computation', async () => {
    const tx = await platformBankingService.recordTransaction({
      type: 'INBOUND_ESCROW',
      payerType: 'CUSTOMER',
      payerId: 'usr_cust_ramesh',
      payerName: 'Ramesh Verma',
      payerMobile: '9810012345',
      payeeType: 'WORKER',
      payeeId: 'wkr_rajesh_mason',
      payeeName: 'Rajesh Mistri',
      payeeMobile: '9876543210',
      purposeType: 'ESCROW',
      purpose: 'Stage 1 Advance: Plinth & Foundation Brickwork',
      grossAmount: 10000,
      amount: 10000,
      paymentMethod: 'UPI',
      utrNumber: '998877665544',
      status: 'ESCROW_HOLD',
      agreementId: 'agr_faridabad_01',
      jobTitle: 'Plinth construction in Sector 15 Faridabad'
    });

    expect(tx.id).toBeDefined();
    expect(tx.status).toBe('ESCROW_HOLD');
    expect(tx.grossAmount).toBe(10000);
    expect(tx.commissionAmount).toBe(500); // 5% of 10,000
    expect(tx.netWorkerAmount).toBe(9500);
    expect(tx.amount).toBe(10000);
    expect(tx.utrNumber).toBe('998877665544');
    expect(tx.agreementId).toBe('agr_faridabad_01');
    expect(tx.payeeName).toBe('Rajesh Mistri');
    expect(tx.payerName).toBe('Ramesh Verma');
  });

  it('allows Admin to release escrow payout to worker upon milestone completion', async () => {
    const tx = await platformBankingService.recordTransaction({
      type: 'INBOUND_ESCROW',
      payerType: 'CUSTOMER',
      payerId: 'usr_cust_suresh',
      payerName: 'Suresh Kumar',
      payerMobile: '9811122233',
      payeeType: 'WORKER',
      payeeId: 'wkr_ramesh_painter',
      payeeName: 'Ramesh Painter',
      payeeMobile: '9876500000',
      purposeType: 'ESCROW',
      purpose: 'Stage 2: Exterior Wall Painting',
      grossAmount: 8000,
      amount: 8000,
      paymentMethod: 'IMPS',
      utrNumber: '887766554433',
      status: 'ESCROW_HOLD',
      agreementId: 'agr_faridabad_02',
      jobTitle: 'Exterior painting Sector 16'
    });

    expect(tx.status).toBe('ESCROW_HOLD');

    // Admin releases payout
    const released = await platformBankingService.releaseWorkerPayout(
      tx.id,
      'BANK-DISBURSE-UTR-123456',
      ADMIN_EMAIL
    );

    expect(released).toBeDefined();
    expect(released?.status).toBe('SUCCESS');
    expect(released?.payoutUtr).toBe('BANK-DISBURSE-UTR-123456');
    expect(released?.payoutDate).toBeDefined();
  });

  it('supports flagging disputes and resolving them with refund or worker release', async () => {
    const tx = await platformBankingService.recordTransaction({
      type: 'INBOUND_ESCROW',
      payerType: 'CUSTOMER',
      payerId: 'usr_cust_vikram',
      payerName: 'Vikram Malhotra',
      payerMobile: '9822233344',
      payeeType: 'WORKER',
      payeeId: 'wkr_manoj_tile',
      payeeName: 'Manoj Tile Specialist',
      payeeMobile: '9899988877',
      purposeType: 'ESCROW',
      purpose: 'Bathroom Tiling Stage 1',
      grossAmount: 12000,
      amount: 12000,
      paymentMethod: 'UPI',
      utrNumber: '112233445566',
      status: 'ESCROW_HOLD',
      agreementId: 'agr_faridabad_03',
      jobTitle: 'Bathroom Tiling'
    });

    // Mark as disputed
    const disputed = await platformBankingService.markDispute(
      tx.id,
      'Tiles leveling uneven, employer paused verification',
      ADMIN_EMAIL
    );

    expect(disputed?.status).toBe('DISPUTED');
    expect(disputed?.disputeStatus).toBe('DISPUTED');
    expect(disputed?.disputeReason).toContain('leveling uneven');

    // Admin mediates and resolves dispute with refund to customer
    const resolved = await platformBankingService.resolveDispute(
      tx.id,
      'RESOLVED_CUSTOMER',
      'Mediated by Admin: 100% refund approved after on-site review.',
      ADMIN_EMAIL
    );

    expect(resolved?.status).toBe('REFUNDED');
    expect(resolved?.disputeStatus).toBe('RESOLVED_CUSTOMER');
    expect(resolved?.disputeNotes).toContain('Mediated by Admin');
    expect(resolved?.resolvedBy).toBe(ADMIN_EMAIL);
  });

  it('generates formatted CSV with Excel UTF-8 BOM for Master, Worker, and Customer ledgers', () => {
    const transactions = platformBankingService.getTransactions();
    expect(transactions.length).toBeGreaterThan(0);

    const csvContent = platformBankingService.exportToCsv(transactions, 'Master_Ledger_Export');
    expect(csvContent).toBeDefined();
    // Must begin with UTF-8 BOM \uFEFF for proper Hindi characters in Excel
    expect(csvContent.charCodeAt(0)).toBe(0xFEFF);
    // Must contain CSV header fields
    expect(csvContent).toContain('Invoice / Ref No');
    expect(csvContent).toContain('Gross Amount (INR)');
    expect(csvContent).toContain('Platform Commission (INR)');
    expect(csvContent).toContain('Net Worker Amount (INR)');
  });

  it('supports wiping all mock banking transactions and re-seeding demo data', () => {
    // Clear all transactions
    platformBankingService.clearAllMockData();
    expect(platformBankingService.getTransactions().length).toBe(0);

    // Re-seed demo transactions
    platformBankingService.seedDemoData();
    expect(platformBankingService.getTransactions().length).toBeGreaterThan(0);

    // Delete single transaction
    const firstTx = platformBankingService.getTransactions()[0];
    platformBankingService.deleteTransaction(firstTx.id);
    expect(platformBankingService.getTransactions().some((t) => t.id === firstTx.id)).toBe(false);
  });
});
