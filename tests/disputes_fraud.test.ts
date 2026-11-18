import { describe, it, expect } from 'vitest';
import { adminService } from '../web/src/services/adminService';

describe('SMART KAAM - Disputes, Fraud Prevention & City Expansion (Phase 8 / Section 18)', () => {
  it('creates and tracks customer-worker disputes with sequential ticket numbering', () => {
    const newDispute = adminService.createDispute({
      complainantId: 'usr_customer_amit',
      complainantName: 'Amit Gupta',
      complainantRole: 'Customer',
      respondentId: 'wkr_vikram_carpenter',
      respondentName: 'Vikram Singh',
      respondentRole: 'Carpenter',
      category: 'WORK_QUALITY',
      description: 'Shuttering plywood alignment off by 2 inches in basement beam casting'
    });

    expect(newDispute.ticketNumber).toMatch(/^SK-DIS-2026-\d{3}$/);
    expect(newDispute.status).toBe('OPEN');
    expect(newDispute.category).toBe('WORK_QUALITY');
  });

  it('updates dispute status to RESOLVED with mediator settlement notes', () => {
    const disputes = adminService.getDisputes();
    const target = disputes[0];

    const updated = adminService.updateDisputeStatus(
      target.id,
      'RESOLVED',
      'Mediator resolved issue: Carpenter re-aligned shuttering without additional charge.'
    );

    expect(updated.status).toBe('RESOLVED');
    expect(updated.resolutionNotes).toContain('Carpenter re-aligned');
    expect(updated.resolvedAt).toBeDefined();
  });

  it('detects and flags abnormal worker rate tampering', () => {
    const alert = adminService.flagRateTampering(
      'wkr_fraud_99',
      'Suspicious Spammer',
      'Mason',
      80, // ₹80/day is severe tampering
      900 // Benchmark ₹900/day
    );

    expect(alert.alertType).toBe('RATE_TAMPERING');
    expect(alert.severity).toBe('HIGH');
    expect(alert.details).toContain('₹80/day');
    expect(alert.isDismissed).toBe(false);

    // Dismiss alert test
    adminService.dismissFraudAlert(alert.id);
    const activeAlerts = adminService.getFraudAlerts(true);
    expect(activeAlerts.some((a) => a.id === alert.id)).toBe(false);
  });

  it('manages multi-city expansion without code deployment', () => {
    const initialCount = adminService.getCities().length;

    const added = adminService.addCity(
      'Sonipat',
      'सोनीपत',
      'Haryana',
      35
    );

    expect(added.cityName).toBe('Sonipat');
    expect(added.state).toBe('Haryana');
    expect(added.isActive).toBe(true);
    expect(adminService.getCities().length).toBe(initialCount + 1);

    // Toggle active state
    const toggled = adminService.toggleCityActive(added.id);
    expect(toggled.isActive).toBe(false);
  });
});

