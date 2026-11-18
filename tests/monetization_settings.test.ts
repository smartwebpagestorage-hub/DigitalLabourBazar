import { describe, it, expect } from 'vitest';
import { monetizationService } from '../web/src/services/monetizationService';

describe('SMART KAAM - Subscriptions & Monetization Settings (Phase 7 / Section 16)', () => {
  it('initializes with FREE_LAUNCH_MODE for Faridabad Hub', () => {
    const settings = monetizationService.getSettings();
    expect(settings.mode).toBe('FREE_LAUNCH_MODE');
    expect(settings.launchCity).toBe('Faridabad');
    expect(settings.commissionPercentage).toBe(0);
    expect(settings.gstPercentage).toBe(18);
  });

  it('allows Super Admin to toggle monetization mode', () => {
    const nextMode = monetizationService.toggleMonetizationMode();
    expect(nextMode).toBe('MONETIZATION_ACTIVE');
    expect(monetizationService.isFreeLaunchMode()).toBe(false);

    // Toggle back to FREE_LAUNCH_MODE for launch consistency
    const resetMode = monetizationService.toggleMonetizationMode();
    expect(resetMode).toBe('FREE_LAUNCH_MODE');
    expect(monetizationService.isFreeLaunchMode()).toBe(true);
  });

  it('provides all 4 tiered subscription plans with bilingual features', () => {
    const plans = monetizationService.getAllPlans();
    expect(plans.length).toBe(4);

    const freePlan = plans.find((p) => p.tier === 'FREE');
    const silverPlan = plans.find((p) => p.tier === 'SILVER');
    const goldPlan = plans.find((p) => p.tier === 'GOLD');
    const platinumPlan = plans.find((p) => p.tier === 'PLATINUM');

    expect(freePlan?.priceMonthly).toBe(0);
    expect(silverPlan?.priceMonthly).toBe(299);
    expect(goldPlan?.priceMonthly).toBe(799);
    expect(goldPlan?.isPopular).toBe(true);
    expect(platinumPlan?.priceMonthly).toBe(1999);

    expect(silverPlan?.features.length).toBeGreaterThanOrEqual(4);
    expect(silverPlan?.featuresHi.length).toBeGreaterThanOrEqual(4);
  });

  it('activates user subscription with ₹0 cost during FREE_LAUNCH_MODE', () => {
    const sub = monetizationService.subscribeUser({
      userId: 'usr_test_worker_1',
      userName: 'Rajesh Mistri',
      userRole: 'Senior Mason',
      planId: 'plan_silver',
      billingCycle: 'MONTHLY'
    });

    expect(sub.userId).toBe('usr_test_worker_1');
    expect(sub.status).toBe('ACTIVE');
    expect(sub.tier).toBe('SILVER');
    expect(sub.amountPaid).toBe(0);
    expect(sub.paymentMode).toBe('FREE_LAUNCH');

    const fetchedSub = monetizationService.getUserSubscription('usr_test_worker_1');
    expect(fetchedSub).toBeDefined();
    expect(fetchedSub?.planId).toBe('plan_silver');
  });

  it('books featured listing with 2.5x search boost multiplier', () => {
    const featured = monetizationService.bookFeaturedListing({
      userId: 'usr_test_worker_1',
      userName: 'Rajesh Mistri',
      role: 'Mason',
      sector: 'Sector 15',
      city: 'Faridabad',
      durationDays: 15
    });

    expect(featured.userId).toBe('usr_test_worker_1');
    expect(featured.status).toBe('ACTIVE');
    expect(featured.boostRank).toBe(2.5);
    expect(featured.durationDays).toBe(15);
    expect(monetizationService.isUserFeatured('usr_test_worker_1')).toBe(true);
  });
});

