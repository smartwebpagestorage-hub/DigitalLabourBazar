/**
 * SMART KAAM - Dynamic Categories, Skills and Individual Rate Types
 */

import { UserVerification, UserLocation, RoleCode } from './user';

export type RateUnitCode =
  | 'PER_DAY'
  | 'PER_HOUR'
  | 'PER_SQ_FT'
  | 'PER_SQ_MTR'
  | 'PER_RUNNING_FT'
  | 'PER_PIECE'
  | 'PER_ROOM'
  | 'PER_VISIT'
  | 'PER_PROJECT'
  | 'CUSTOM_UNIT';

export interface RateUnitDefinition {
  code: RateUnitCode;
  labelEn: string;
  labelHi: string;
  symbol: string;
  descriptionEn: string;
  descriptionHi: string;
}

export interface DynamicSkill {
  id: string;                      // unique slug, e.g. "pvc_flooring"
  categoryId: string;              // parent category id e.g. "flooring"
  nameEn: string;
  nameHi: string;
  descriptionEn?: string;
  descriptionHi?: string;
  defaultUnit: RateUnitCode;
  allowedUnits: RateUnitCode[];
  suggestedRateMin: number;        // Benchmark market rate minimum
  suggestedRateMax: number;        // Benchmark market rate maximum
  isActive: boolean;
  isPopular?: boolean;
}

export interface DynamicCategory {
  id: string;                      // e.g. "masonry", "flooring", "electrical"
  nameEn: string;
  nameHi: string;
  descriptionEn: string;
  descriptionHi: string;
  icon: string;                    // Lucide icon key or emoji
  imageUrl?: string;               // Uploaded picture / logo URL or base64
  colorScheme?: string;            // Tailwind color class e.g. bg-emerald-600
  dailyBaseRate?: number;          // Daily benchmark wage e.g. 850
  hourlyRate?: number;             // Hourly wage e.g. 120
  displayOrder: number;
  isActive: boolean;
  subcategories?: {
    id: string;
    nameEn: string;
    nameHi: string;
  }[];
  skills: DynamicSkill[];
}

export interface WorkerSkillRate {
  id: string;                      // skill slug
  skillNameEn: string;
  skillNameHi: string;
  categoryId: string;
  rateUnit: RateUnitCode;
  standardRate: number;            // e.g. ₹900
  minimumRate: number;             // e.g. ₹800
  isNegotiable: boolean;           // true if open to discussion
  rateOnRequest: boolean;          // true if custom quote needed
  experienceYears: number;         // experience in this specific skill
  isAvailable: boolean;            // currently offering this skill
  serviceAreaNotes?: string;
  updatedAt: string;
}

export interface RateHistoryRecord {
  id: string;
  workerId: string;
  skillId: string;
  oldStandardRate: number;
  newStandardRate: number;
  oldUnit: RateUnitCode;
  newUnit: RateUnitCode;
  changedAt: string;
  confirmedByCustomer?: boolean;
}

export interface WorkerSearchFilters {
  latitude: number;
  longitude: number;
  radiusKm: 1 | 5 | 10 | 20 | 50;
  city?: string;
  sector?: string;
  pinCode?: string;
  primaryRole?: RoleCode;
  skillId?: string;
  categoryId?: string;
  maxDailyRate?: number;
  minExperience?: number;
  minRating?: number;
  onlyAvailable?: boolean;
  onlyVerified?: boolean;
  searchQuery?: string;
  sortBy?: 'distance' | 'price' | 'rating' | 'experience';
}

export interface WorkerSearchResult {
  id: string;
  fullName: string;
  photoURL: string | null;
  mobileNumber?: string;
  primaryRole: RoleCode;
  roleNameEn: string;
  roleNameHi: string;
  location: UserLocation;
  distanceKm: number;
  ratingAverage: number;
  ratingCount: number;
  completedJobsCount: number;
  verification: UserVerification;
  availability: 'AVAILABLE' | 'BUSY';
  skillRates: WorkerSkillRate[];
  primaryRateDisplay: {
    amount: number;
    unit: RateUnitCode;
    unitLabel: string;
    isNegotiable: boolean;
    rateOnRequest: boolean;
  };
}
