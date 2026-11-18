/**
 * SMART KAAM - Jobs, Applications, Cost Estimates and Quotations Types
 */

import { RoleCode, UserLocation } from './user';
import { RateUnitCode } from './skills';

export type BudgetType = 'DAILY' | 'HOURLY' | 'SQFT' | 'PIECE' | 'FIXED';

export type JobStatus = 'OPEN' | 'IN_REVIEW' | 'AWARDED' | 'COMPLETED' | 'CANCELLED';

export type ApplicationStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'REVISED';

export type QuotationStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'REVISION_REQUESTED';

export interface JobPost {
  id: string;
  customerId: string;
  customerName: string;
  title: string;
  description: string;
  primaryRole: RoleCode;
  categoryId: string;
  skillsRequired: string[];
  location: UserLocation;
  budgetType: BudgetType;
  budgetAmount: number;
  durationDays: number;
  workersNeeded: number;
  expectedStartDate: string;
  status: JobStatus;
  applicationsCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface JobApplication {
  id: string;
  jobId: string;
  workerId: string;
  workerName: string;
  workerRole: RoleCode;
  workerRating: number;
  workerExperienceYears?: number;
  workerDistanceKm?: number;
  proposedRate: number;
  rateUnit: RateUnitCode;
  estimatedDays: number;
  coverNote: string;
  status: ApplicationStatus;
  appliedAt: string;
}

export interface Quotation {
  id: string;
  quotationNumber: string;         // e.g. "SK-QT-2026-0042"
  jobId?: string;
  customerId: string;
  workerId: string;
  workerName: string;
  workerRole: string;
  workerRating: number;
  workerExperienceYears: number;
  workerDistanceKm: number;
  workDescription: string;
  skills: string[];
  labourCharges: number;
  materialCharges: number;
  additionalCharges: number;       // e.g. transport, equipment
  totalAmount: number;             // labour + material + additional
  estimatedDurationDays: number;
  validityDate: string;
  termsAndConditions: string[];
  status: QuotationStatus;
  createdAt: string;
  reviewedAt?: string;
}

export interface EstimateItem {
  id: string;
  category: string;
  skillNameEn: string;
  skillNameHi: string;
  calculationType: 'DAILY' | 'HOURLY' | 'SQFT' | 'PIECE' | 'FIXED';
  unit: RateUnitCode;
  rate: number;
  workersCount: number;
  durationOrQuantity: number;
  subtotal: number;
}

export interface CostEstimate {
  id: string;
  customerId: string;
  title: string;
  items: EstimateItem[];
  totalLabourCost: number;
  estimatedDurationDays: number;
  isNonBinding: boolean;
  disclaimer: string;
  createdAt: string;
}
