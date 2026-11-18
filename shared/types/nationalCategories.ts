/**
 * SMART KAAM 2.0 - 16 Master National Employment & Labour Categories
 * Rural Labour Bazar LLP
 */

import { RateUnitCode } from './skills';

export interface NationalSubTask {
  id: string;
  nameHi: string;
  nameEn: string;
  defaultUnit: RateUnitCode;
  allowedUnits: RateUnitCode[];
  suggestedRateDailyMin: number;
  suggestedRateDailyMax: number;
  isPopular?: boolean;
}

export interface NationalCategory {
  id: string;
  code: string;
  orderIndex: number;
  nameHi: string;
  nameEn: string;
  descriptionHi: string;
  descriptionEn: string;
  icon: string;
  imageUrl?: string;
  colorScheme: string;
  dailyBaseRate?: number;
  hourlyRate?: number;
  subTasks: NationalSubTask[];
  isActive: boolean;
}

