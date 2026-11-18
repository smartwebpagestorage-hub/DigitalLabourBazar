/**
 * SMART KAAM 2.0 - Rural Labour Bazar LLP
 * Configurable Platform Pricing & Commission Settings
 * All fees, OTP charges, website login charges and commissions must be configurable by Super Admin.
 */

export interface RolePricingSetting {
  registrationFee: number;       // One-time or annual
  registrationValidityDays?: number; // e.g. 365 days for shopkeeper
  jobApplyOrPostFee: number;     // e.g. 10 for worker, 20 for employer
  jobFeeValidityDays: number;    // e.g. 20 days validity
  jobFeePerWorkerMultiplier?: boolean; // True for Org & Group Leader (per worker)
  commissionPercent: number;     // 1% for worker, 2% for employer/org
  otpCharge: number;             // Rs 1 or 2 per OTP
  websiteLoginCharge: number;    // Rs 1 or 2 per login
  loginCommissionPayable?: number; // Rs 2 per worker login payable to Shopkeeper
}

export interface PlatformPricingSettings {
  worker: RolePricingSetting;
  employerIndividual: RolePricingSetting;
  employerOrganisation: RolePricingSetting;
  groupLeader: RolePricingSetting;
  shopkeeper: RolePricingSetting;
  
  currency: string;
  taxGstPercent: number; // For future statutory invoicing
  updatedAt: string;
  updatedBy: string;
}

export const DEFAULT_PLATFORM_PRICING: PlatformPricingSettings = {
  worker: {
    registrationFee: 0,
    jobApplyOrPostFee: 10,
    jobFeeValidityDays: 20,
    commissionPercent: 1.0,
    otpCharge: 1.0,
    websiteLoginCharge: 1.0
  },
  employerIndividual: {
    registrationFee: 0,
    jobApplyOrPostFee: 20,
    jobFeeValidityDays: 20,
    commissionPercent: 2.0,
    otpCharge: 1.0,
    websiteLoginCharge: 2.0
  },
  employerOrganisation: {
    registrationFee: 30, // One time
    jobApplyOrPostFee: 10, // Per job per worker
    jobFeeValidityDays: 20,
    jobFeePerWorkerMultiplier: true,
    commissionPercent: 2.0,
    otpCharge: 2.0,
    websiteLoginCharge: 2.0
  },
  groupLeader: {
    registrationFee: 0,
    jobApplyOrPostFee: 10, // Per job per worker
    jobFeeValidityDays: 20,
    jobFeePerWorkerMultiplier: true,
    commissionPercent: 1.0,
    otpCharge: 1.0,
    websiteLoginCharge: 1.0
  },
  shopkeeper: {
    registrationFee: 20, // For 1 year
    registrationValidityDays: 365,
    jobApplyOrPostFee: 0,
    jobFeeValidityDays: 0,
    commissionPercent: 0,
    otpCharge: 1.0,
    websiteLoginCharge: 0,
    loginCommissionPayable: 2.0 // Receives Rs 2 per verified worker login referred
  },
  currency: 'INR',
  taxGstPercent: 18.0,
  updatedAt: new Date().toISOString(),
  updatedBy: 'System Default'
};

