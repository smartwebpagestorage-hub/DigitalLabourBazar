/**
 * SMART KAAM - Daily Attendance, Wage Management & Direct Payment Ledger Types (Sections 14 & 15)
 */

export type AttendanceStatus = 'PRESENT' | 'HALF_DAY' | 'ABSENT' | 'OVERTIME';

export type PaymentMode = 'CASH' | 'DIRECT_UPI' | 'BANK_TRANSFER';

export interface AttendanceRecord {
  id: string;
  agreementId: string;
  workerId: string;
  workerName: string;
  workerRole: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  overtimeHours: number;
  dailyRate: number;
  overtimeRate: number;
  calculatedDailyWage: number;
  notes?: string;
  createdAt: string;
}

export interface AdvancePaymentRecord {
  id: string;
  agreementId: string;
  customerId: string;
  workerId: string;
  workerName: string;
  amount: number;
  paymentDate: string; // YYYY-MM-DD
  paymentMode: PaymentMode;
  referenceNumber?: string; // UPI UTR or Cash acknowledgment
  notes?: string;
  createdAt: string;
}

export interface WorkerLedgerSummary {
  workerId: string;
  workerName: string;
  workerRole: string;
  dailyRate: number;
  overtimeRate: number;
  presentDays: number;
  halfDays: number;
  absentDays: number;
  totalWorkDays: number; // presentDays + (0.5 * halfDays)
  overtimeHours: number;
  totalWagesEarned: number;
  totalAdvancePaid: number;
  netBalancePayable: number;
}

export interface DirectPaymentReceipt {
  id: string;
  receiptNumber: string; // e.g. "SK-RCP-2026-001"
  agreementId?: string;
  customerId: string;
  customerName: string;
  workerId: string;
  workerName: string;
  workerRole: string;
  amount: number;
  paymentMode: PaymentMode;
  transactionReference: string; // UPI UTR or Cash Voucher
  purpose: string; // e.g. "Weekly Wage Settlement (Stage 2 Brickwork)", "Advance (Peshgi)"
  receiptDate: string;
  createdAt: string;
}

export interface FinancialExpenseSummary {
  totalLabourPaid: number;
  totalAdvancePaid: number;
  totalMaterialPaid: number;
  totalEquipmentPaid: number;
  grandTotalSpent: number;
}

