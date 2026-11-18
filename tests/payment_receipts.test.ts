import { describe, it, expect } from 'vitest';
import { ledgerService } from '../web/src/services/ledgerService';

describe('SMART KAAM - Direct Payment Receipts & Expense Ledger (Phase 6 / Section 15)', () => {
  const AGREEMENT_ID = 'agr_test_receipts_01';

  it('records direct peer-to-peer UPI payment receipt with sequential receipt number', () => {
    const receipt = ledgerService.recordDirectPayment({
      agreementId: AGREEMENT_ID,
      customerId: 'usr_customer_amit',
      customerName: 'Amit Gupta (अमित गुप्ता)',
      workerId: 'wkr_rajesh_mason',
      workerName: 'Rajesh Mistri (राजेश मिस्त्री)',
      workerRole: 'Senior Mason / राज मिस्त्री',
      amount: 4500,
      paymentMode: 'DIRECT_UPI',
      transactionReference: 'UPI/607718293991/GPay',
      purpose: 'Stage 1 completion settlement for brickwork',
      receiptDate: '2026-03-09'
    });

    expect(receipt.id).toBeDefined();
    expect(receipt.receiptNumber).toMatch(/^SK-RCP-2026-\d{3}$/);
    expect(receipt.amount).toBe(4500);
    expect(receipt.paymentMode).toBe('DIRECT_UPI');
    expect(receipt.transactionReference).toBe('UPI/607718293991/GPay');
  });

  it('records cash payment receipt voucher with cash reference', () => {
    const cashReceipt = ledgerService.recordDirectPayment({
      agreementId: AGREEMENT_ID,
      customerId: 'usr_customer_amit',
      customerName: 'Amit Gupta (अमित गुप्ता)',
      workerId: 'wkr_sunil_helper',
      workerName: 'Sunil Helper (सुनील)',
      workerRole: 'Construction Labour',
      amount: 1500,
      paymentMode: 'CASH',
      transactionReference: 'CASH-SETTLE-VOUCHER-99',
      purpose: 'Weekly settlement for soil shifting and mortar mixing',
      receiptDate: '2026-03-09'
    });

    expect(cashReceipt.receiptNumber).toMatch(/^SK-RCP-2026-\d{3}$/);
    expect(cashReceipt.amount).toBe(1500);
    expect(cashReceipt.paymentMode).toBe('CASH');
  });

  it('calculates accurate financial expense summary across labour, advances, and materials', () => {
    const summary = ledgerService.getFinancialExpenseSummary(AGREEMENT_ID);

    expect(summary.totalLabourPaid).toBeGreaterThanOrEqual(6000); // 4500 + 1500 from above tests
    expect(summary.totalMaterialPaid).toBeGreaterThan(0);
    expect(summary.grandTotalSpent).toBe(
      summary.totalLabourPaid + summary.totalAdvancePaid + summary.totalMaterialPaid + summary.totalEquipmentPaid
    );
  });

  it('filters receipts specifically for a given agreement or returns all platform receipts', () => {
    const agreementReceipts = ledgerService.getPaymentReceipts(AGREEMENT_ID);
    expect(agreementReceipts.length).toBeGreaterThanOrEqual(2);
    agreementReceipts.forEach((r) => {
      expect(r.agreementId).toBe(AGREEMENT_ID);
    });

    const allReceipts = ledgerService.getPaymentReceipts();
    expect(allReceipts.length).toBeGreaterThanOrEqual(agreementReceipts.length);
  });
});

