/**
 * SMART KAAM 2.0 - Rural Labour Bazar LLP
 * Platform Default Fee Settings & Calculation Engine
 */

import { PlatformPricingSettings, DEFAULT_PLATFORM_PRICING } from '../types/pricingSettings';

export { DEFAULT_PLATFORM_PRICING };

/**
 * Calculates applicable job apply or post fee based on user role and settings
 */
export function calculateJobFee(
  userType: string,
  settings: PlatformPricingSettings = DEFAULT_PLATFORM_PRICING,
  workerCount: number = 1
): { fee: number; validityDays: number; perWorker: boolean } {
  switch (userType) {
    case 'EMPLOYER_ORGANISATION':
    case 'ORGANISATION':
      return {
        fee: settings.employerOrganisation.jobApplyOrPostFee * Math.max(1, workerCount),
        validityDays: settings.employerOrganisation.jobFeeValidityDays,
        perWorker: true
      };
    case 'LB_GROUP_LEADER':
    case 'GROUP_LEADER':
      return {
        fee: settings.groupLeader.jobApplyOrPostFee * Math.max(1, workerCount),
        validityDays: settings.groupLeader.jobFeeValidityDays,
        perWorker: true
      };
    case 'EMPLOYER_INDIVIDUAL':
    case 'CUSTOMER':
      return {
        fee: settings.employerIndividual.jobApplyOrPostFee,
        validityDays: settings.employerIndividual.jobFeeValidityDays,
        perWorker: false
      };
    case 'WORKER':
    default:
      return {
        fee: settings.worker.jobApplyOrPostFee,
        validityDays: settings.worker.jobFeeValidityDays,
        perWorker: false
      };
  }
}

/**
 * Calculates platform commission on an agreement or work completion
 */
export function calculateCommission(
  rateAmount: number,
  userType: string,
  settings: PlatformPricingSettings = DEFAULT_PLATFORM_PRICING
): { commissionRatePercent: number; commissionAmount: number } {
  let percent = 1.0;
  if (userType === 'EMPLOYER_INDIVIDUAL' || userType === 'EMPLOYER_ORGANISATION' || userType === 'ORGANISATION' || userType === 'CUSTOMER') {
    percent = settings.employerIndividual.commissionPercent;
  } else if (userType === 'WORKER' || userType === 'LB_GROUP_LEADER') {
    percent = settings.worker.commissionPercent;
  }
  const commissionAmount = Math.round((rateAmount * percent) / 100);
  return { commissionRatePercent: percent, commissionAmount };
}

/**
 * Gets registration fee for a role
 */
export function getRegistrationFee(
  userType: string,
  settings: PlatformPricingSettings = DEFAULT_PLATFORM_PRICING
): { fee: number; validityDays?: number } {
  switch (userType) {
    case 'EMPLOYER_ORGANISATION':
    case 'ORGANISATION':
      return { fee: settings.employerOrganisation.registrationFee };
    case 'LB_SHOPKEEPER':
    case 'SHOPKEEPER':
      return { 
        fee: settings.shopkeeper.registrationFee, 
        validityDays: settings.shopkeeper.registrationValidityDays || 365 
      };
    case 'WORKER':
    case 'EMPLOYER_INDIVIDUAL':
    case 'LB_GROUP_LEADER':
    default:
      return { fee: 0 };
  }
}

