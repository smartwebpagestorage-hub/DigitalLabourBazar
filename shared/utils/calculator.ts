/**
 * SMART KAAM - Smart Labour & Construction Cost Calculator Engine (Section 7)
 */

import { EstimateItem, CostEstimate } from '../types/jobs';

export const ESTIMATE_NON_BINDING_DISCLAIMER = 
  "Estimate is indicative and non-binding. Actual quantities and final costs may vary after physical site inspection and mutual agreement.";

export const ESTIMATE_NON_BINDING_DISCLAIMER_HI = 
  "यह प्राक्कलन केवल सांकेतिक और गैर-बाध्यकारी है। साइट के भौतिक निरीक्षण और आपसी सहमति के बाद वास्तविक दरें व दिन भिन्न हो सकते हैं।";

/**
 * A. Daily Wage Calculation: Daily Rate × Workers × Days
 */
export function calculateDailyWage(
  dailyRate: number,
  workerCount: number,
  days: number
): {
  subtotal: number;
  breakdown: string;
} {
  const cleanRate = Math.max(0, dailyRate);
  const cleanWorkers = Math.max(1, Math.round(workerCount));
  const cleanDays = Math.max(1, Math.round(days));
  const subtotal = cleanRate * cleanWorkers * cleanDays;

  return {
    subtotal,
    breakdown: `₹${cleanRate} × ${cleanWorkers} Workers × ${cleanDays} Days = ₹${subtotal.toLocaleString('en-IN')}`
  };
}

/**
 * B. Hourly Rate Calculation: Hourly Rate × Workers × Hours
 */
export function calculateHourlyCost(
  hourlyRate: number,
  workerCount: number,
  hours: number
): {
  subtotal: number;
  breakdown: string;
} {
  const cleanRate = Math.max(0, hourlyRate);
  const cleanWorkers = Math.max(1, Math.round(workerCount));
  const cleanHours = Math.max(1, hours);
  const subtotal = Math.round(cleanRate * cleanWorkers * cleanHours);

  return {
    subtotal,
    breakdown: `₹${cleanRate} × ${cleanWorkers} Workers × ${cleanHours} Hours = ₹${subtotal.toLocaleString('en-IN')}`
  };
}

/**
 * C. Square Foot Rate Calculation: Rate × Total Area
 */
export function calculateAreaCost(
  ratePerSqFt: number,
  totalSqFt: number
): {
  subtotal: number;
  breakdown: string;
} {
  const cleanRate = Math.max(0, ratePerSqFt);
  const cleanArea = Math.max(0, totalSqFt);
  const subtotal = Math.round(cleanRate * cleanArea);

  return {
    subtotal,
    breakdown: `₹${cleanRate}/sq ft × ${cleanArea} Sq Ft = ₹${subtotal.toLocaleString('en-IN')}`
  };
}

/**
 * D. Per Piece / Item Calculation: Rate × Number of Pieces
 */
export function calculatePieceCost(
  ratePerPiece: number,
  numberOfPieces: number
): {
  subtotal: number;
  breakdown: string;
} {
  const cleanRate = Math.max(0, ratePerPiece);
  const cleanPieces = Math.max(0, Math.round(numberOfPieces));
  const subtotal = cleanRate * cleanPieces;

  return {
    subtotal,
    breakdown: `₹${cleanRate}/pc × ${cleanPieces} Items = ₹${subtotal.toLocaleString('en-IN')}`
  };
}

/**
 * Computes complete project estimate from an array of EstimateItems
 */
export function calculateCombinedEstimate(
  title: string,
  customerId: string,
  items: EstimateItem[],
  language: 'en' | 'hi' = 'en'
): CostEstimate {
  const totalLabourCost = items.reduce((sum, item) => sum + item.subtotal, 0);
  
  // Find maximum duration among items
  const estimatedDurationDays = items.reduce((max, item) => {
    if (item.calculationType === 'DAILY') {
      return Math.max(max, item.durationOrQuantity);
    }
    return max;
  }, 1);

  return {
    id: `est_${Date.now()}`,
    customerId,
    title,
    items,
    totalLabourCost,
    estimatedDurationDays,
    isNonBinding: true,
    disclaimer: language === 'hi' ? ESTIMATE_NON_BINDING_DISCLAIMER_HI : ESTIMATE_NON_BINDING_DISCLAIMER,
    createdAt: new Date().toISOString()
  };
}

