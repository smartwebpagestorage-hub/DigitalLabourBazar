import { describe, it, expect } from 'vitest';
import { monetizationService } from '../web/src/services/monetizationService';

describe('SMART KAAM - Owner Financial Accounting & GST (Phase 7 / Section 17)', () => {
  it('records revenue and accurately computes 18% GST and net platform income', () => {
    // Record ₹11,800 revenue (should be ₹1,800 GST @ 18% inclusive and ₹10,000 net)
    const rev = monetizationService.recordRevenue({
      source: 'ADVERTISEMENT',
      description: 'Tata Tiscon Steel Authorized Dealer Banner (Faridabad Sector 12)',
      amount: 11800,
      paymentRef: 'UPI/998877665544'
    });

    expect(rev.type).toBe('REVENUE');
    expect(rev.amount).toBe(11800);
    expect(rev.gstRate).toBe(18);
    expect(rev.gstAmount).toBe(1800);
    expect(rev.netAmount).toBe(10000);
  });

  it('records operational expenses without GST deduction', () => {
    const exp = monetizationService.recordExpense({
      category: 'SMS_OTP',
      description: 'DLT SMS credits recharge for Faridabad verification OTPs',
      amount: 1200
    });

    expect(exp.type).toBe('EXPENSE');
    expect(exp.amount).toBe(1200);
    expect(exp.netAmount).toBe(1200);
  });

  it('calculates comprehensive Financial Summary with P&L rollup', () => {
    const summary = monetizationService.getFinancialSummary();

    expect(summary.totalGrossRevenue).toBeGreaterThan(0);
    expect(summary.totalGstCollected).toBeGreaterThan(0);
    expect(summary.totalNetRevenue).toBe(summary.totalGrossRevenue - summary.totalGstCollected);
    expect(summary.totalExpenses).toBeGreaterThan(0);
    expect(summary.netProfit).toBe(summary.totalNetRevenue - summary.totalExpenses);

    expect(summary.revenueBySource['ADVERTISEMENT']).toBeGreaterThanOrEqual(11800);
    expect(summary.expensesByCategory['SMS_OTP']).toBeGreaterThanOrEqual(1200);
  });

  it('generates a formatted CSV Owner Financial & GST Report for audit', () => {
    const csv = monetizationService.exportFinancialCSV();

    expect(csv).toContain('LABOUR BAZAR - OWNER FINANCIAL STATEMENT & GST REPORT');
    expect(csv).toContain('Faridabad, Haryana, India');
    expect(csv).toContain('Total Gross Revenue');
    expect(csv).toContain('Total GST 18% Collected');
    expect(csv).toContain('Net Platform Profit / Loss');
    expect(csv).toContain('Transaction ID,Date,Type,Category/Source,Description');
  });
});

