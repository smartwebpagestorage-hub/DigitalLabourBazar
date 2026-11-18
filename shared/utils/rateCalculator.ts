/**
 * SMART KAAM - Rate Calculation and Validation Utilities
 */

import { RateUnitCode, WorkerSkillRate } from '../types/skills';

/**
 * Calculates estimated cost based on quantity and rate unit
 */
export function calculateSkillCost(
  rate: number,
  unit: RateUnitCode,
  quantity: number
): {
  unitPrice: number;
  quantity: number;
  unit: RateUnitCode;
  totalCost: number;
  breakdown: string;
} {
  const cleanQuantity = Math.max(0, quantity);
  const total = Math.round(rate * cleanQuantity * 100) / 100;

  let unitLabel = 'unit';
  switch (unit) {
    case 'PER_DAY':
      unitLabel = 'दिन (Days)';
      break;
    case 'PER_HOUR':
      unitLabel = 'घंटे (Hours)';
      break;
    case 'PER_SQ_FT':
      unitLabel = 'वर्ग फुट (Sq Ft)';
      break;
    case 'PER_SQ_MTR':
      unitLabel = 'वर्ग मीटर (Sq Mtr)';
      break;
    case 'PER_RUNNING_FT':
      unitLabel = 'रनिंग फुट (Rft)';
      break;
    case 'PER_PIECE':
      unitLabel = 'नग (Pieces)';
      break;
    case 'PER_ROOM':
      unitLabel = 'कमरा (Rooms)';
      break;
    case 'PER_VISIT':
      unitLabel = 'विजिट (Visits)';
      break;
    case 'PER_PROJECT':
      unitLabel = 'प्रोजेक्ट (Project)';
      break;
    default:
      unitLabel = 'इकाई';
  }

  return {
    unitPrice: rate,
    quantity: cleanQuantity,
    unit,
    totalCost: total,
    breakdown: `₹${rate} × ${cleanQuantity} ${unitLabel} = ₹${total.toLocaleString('en-IN')}`
  };
}

/**
 * Validates a worker's rate configuration
 */
export function validateWorkerRate(skillRate: Partial<WorkerSkillRate>): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!skillRate.id) {
    errors.push('Skill identifier is required');
  }

  if (!skillRate.rateOnRequest) {
    if (typeof skillRate.standardRate !== 'number' || skillRate.standardRate <= 0) {
      errors.push('Standard rate must be greater than zero');
    }

    if (typeof skillRate.minimumRate !== 'number' || skillRate.minimumRate < 0) {
      errors.push('Minimum rate cannot be negative');
    }

    if (
      typeof skillRate.standardRate === 'number' &&
      typeof skillRate.minimumRate === 'number' &&
      skillRate.minimumRate > skillRate.standardRate
    ) {
      errors.push('Minimum negotiable rate cannot exceed the standard rate');
    }
  }

  if (!skillRate.rateUnit) {
    errors.push('Rate unit must be specified');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Format a rate for display (e.g. "₹900/day" or "Rate on Request")
 */
export function formatSkillRateDisplay(
  rate: WorkerSkillRate,
  language: 'en' | 'hi' = 'en'
): string {
  if (rate.rateOnRequest) {
    return language === 'hi' ? 'पूछताछ पर दर (Rate on Request)' : 'Rate on Request';
  }

  let unitSuffix = '';
  switch (rate.rateUnit) {
    case 'PER_DAY':
      unitSuffix = language === 'hi' ? '/दिन' : '/day';
      break;
    case 'PER_HOUR':
      unitSuffix = language === 'hi' ? '/घंटा' : '/hr';
      break;
    case 'PER_SQ_FT':
      unitSuffix = language === 'hi' ? '/वर्ग फुट' : '/sq ft';
      break;
    case 'PER_RUNNING_FT':
      unitSuffix = language === 'hi' ? '/रनिंग फुट' : '/Rft';
      break;
    case 'PER_PIECE':
      unitSuffix = language === 'hi' ? '/नग' : '/pc';
      break;
    case 'PER_ROOM':
      unitSuffix = language === 'hi' ? '/कमरा' : '/room';
      break;
    case 'PER_VISIT':
      unitSuffix = language === 'hi' ? '/विजिट' : '/visit';
      break;
    default:
      unitSuffix = '';
  }

  const negoText = rate.isNegotiable 
    ? (language === 'hi' ? ' (परक्राम्य)' : ' (Nego.)') 
    : '';

  return `₹${rate.standardRate}${unitSuffix}${negoText}`;
}

