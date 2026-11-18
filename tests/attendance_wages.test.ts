import { describe, it, expect } from 'vitest';
import { ledgerService } from '../web/src/services/ledgerService';

describe('SMART KAAM - Daily Attendance, Wages & Worker Ledger (Phase 6 / Section 14)', () => {
  const AGREEMENT_ID = 'agr_test_attendance_01';

  it('accurately calculates wages for PRESENT status (1.0x day rate)', () => {
    const record = ledgerService.recordAttendance({
      agreementId: AGREEMENT_ID,
      workerId: 'wkr_test_mason_1',
      workerName: 'Dinesh Mason',
      workerRole: 'Senior Mason',
      date: '2026-03-10',
      status: 'PRESENT',
      overtimeHours: 0,
      dailyRate: 900,
      overtimeRate: 150,
      notes: 'Full day foundation work'
    });

    expect(record.status).toBe('PRESENT');
    expect(record.calculatedDailyWage).toBe(900);
  });

  it('accurately calculates wages for HALF_DAY status (0.5x day rate)', () => {
    const record = ledgerService.recordAttendance({
      agreementId: AGREEMENT_ID,
      workerId: 'wkr_test_mason_1',
      workerName: 'Dinesh Mason',
      workerRole: 'Senior Mason',
      date: '2026-03-11',
      status: 'HALF_DAY',
      overtimeHours: 0,
      dailyRate: 900,
      overtimeRate: 150,
      notes: 'Rain in morning, worked after lunch'
    });

    expect(record.status).toBe('HALF_DAY');
    expect(record.calculatedDailyWage).toBe(450);
  });

  it('accurately calculates wages for ABSENT status (0.0x day rate)', () => {
    const record = ledgerService.recordAttendance({
      agreementId: AGREEMENT_ID,
      workerId: 'wkr_test_mason_1',
      workerName: 'Dinesh Mason',
      workerRole: 'Senior Mason',
      date: '2026-03-12',
      status: 'ABSENT',
      overtimeHours: 0,
      dailyRate: 900,
      overtimeRate: 150,
      notes: 'Sick leave'
    });

    expect(record.status).toBe('ABSENT');
    expect(record.calculatedDailyWage).toBe(0);
  });

  it('calculates overtime hours correctly in addition to daily wage', () => {
    // 1 Full Day (₹900) + 3 OT hours @ ₹150/hr = ₹900 + ₹450 = ₹1350
    const record = ledgerService.recordAttendance({
      agreementId: AGREEMENT_ID,
      workerId: 'wkr_test_mason_1',
      workerName: 'Dinesh Mason',
      workerRole: 'Senior Mason',
      date: '2026-03-13',
      status: 'PRESENT',
      overtimeHours: 3,
      dailyRate: 900,
      overtimeRate: 150,
      notes: 'Night beam casting OT'
    });

    expect(record.overtimeHours).toBe(3);
    expect(record.calculatedDailyWage).toBe(900 + (3 * 150)); // 1350
  });

  it('replaces duplicate attendance entry for same worker on same date without corrupting data', () => {
    // Update 2026-03-11 from HALF_DAY to PRESENT
    ledgerService.recordAttendance({
      agreementId: AGREEMENT_ID,
      workerId: 'wkr_test_mason_1',
      workerName: 'Dinesh Mason',
      workerRole: 'Senior Mason',
      date: '2026-03-11',
      status: 'PRESENT',
      overtimeHours: 1,
      dailyRate: 900,
      overtimeRate: 150,
      notes: 'Corrected to full day + 1hr OT'
    });

    const recordsForDate = ledgerService.getAttendanceForAgreement(AGREEMENT_ID, '2026-03-11');
    expect(recordsForDate.length).toBe(1);
    expect(recordsForDate[0].status).toBe('PRESENT');
    expect(recordsForDate[0].calculatedDailyWage).toBe(900 + 150); // 1050
  });

  it('records advance payment (Peshgi) and correctly computes Worker Khata Ledger Summary', () => {
    // Log ₹1000 cash advance to Dinesh Mason
    const adv = ledgerService.recordAdvancePayment({
      agreementId: AGREEMENT_ID,
      customerId: 'usr_customer_amit',
      workerId: 'wkr_test_mason_1',
      workerName: 'Dinesh Mason',
      amount: 1000,
      paymentDate: '2026-03-11',
      paymentMode: 'CASH',
      referenceNumber: 'CASH-ADV-1000',
      notes: 'Food advance'
    });

    expect(adv.amount).toBe(1000);
    expect(adv.paymentMode).toBe('CASH');

    const summaries = ledgerService.getWorkerLedgerSummaries(AGREEMENT_ID);
    const dineshSummary = summaries.find((s) => s.workerId === 'wkr_test_mason_1');
    expect(dineshSummary).toBeDefined();

    if (dineshSummary) {
      // Dinesh records:
      // Day 1 (Mar 10): PRESENT (0 OT) = 900
      // Day 2 (Mar 11): PRESENT (1 OT) = 1050
      // Day 3 (Mar 12): ABSENT (0 OT) = 0
      // Day 4 (Mar 13): PRESENT (3 OT) = 1350
      // Total Work Days = 3 Present + 0 Half = 3.0 days
      // Total Wages Earned = 900 + 1050 + 0 + 1350 = 3300
      // Total Advance = 1000
      // Net Balance Payable = 3300 - 1000 = 2300
      expect(dineshSummary.presentDays).toBe(3);
      expect(dineshSummary.absentDays).toBe(1);
      expect(dineshSummary.totalWorkDays).toBe(3.0);
      expect(dineshSummary.overtimeHours).toBe(4); // 0 + 1 + 0 + 3
      expect(dineshSummary.totalWagesEarned).toBe(3300);
      expect(dineshSummary.totalAdvancePaid).toBe(1000);
      expect(dineshSummary.netBalancePayable).toBe(2300);
    }
  });

  it('generates a formatted CSV Haziri & Wage Register for download', () => {
    const csv = ledgerService.generateHaziriCSV(AGREEMENT_ID);
    expect(csv).toContain('LABOUR BAZAR - WORKER HAZIRI & WAGE REGISTER');
    expect(csv).toContain('Worker Name,Role,Daily Rate (INR)');
    expect(csv).toContain('"Dinesh Mason"');
    expect(csv).toContain('DAILY HAZIRI & OVERTIME LOGS');
    expect(csv).toContain('Date,Worker Name,Status,Overtime Hours');
  });
});

