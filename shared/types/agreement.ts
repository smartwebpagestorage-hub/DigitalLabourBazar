/**
 * SMART KAAM - Digital Work Agreement & Project Milestone Management Models (Sections 12 & 13)
 */

export type AgreementStatus =
  | 'DRAFT'
  | 'PENDING_SIGNATURE'
  | 'SIGNED'
  | 'ACTIVE'
  | 'COMPLETED'
  | 'CANCELLED';

export type MaterialResponsibility = 'CUSTOMER' | 'CONTRACTOR' | 'SHARED';

export interface MilestoneStage {
  id: string;
  stageNumber: number;
  title: string;
  titleHi: string;
  description: string;
  targetDays: number;
  amount: number;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'VERIFIED';
  completionPhotos: string[];
  completedAt?: string;
  verifiedAt?: string;
  isDirectPaid: boolean;
}

export interface DailySiteLog {
  id: string;
  agreementId: string;
  date: string;
  workerNotes: string;
  photos: string[];
  workersPresent: number;
  tasksCompleted: string[];
  submittedAt: string;
}

export interface WorkAgreement {
  id: string;
  agreementNumber: string; // e.g. "SK-AGR-2026-001"
  jobId?: string;
  quotationId?: string;
  
  // Parties
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;

  workerId: string;
  workerName: string;
  workerRole: string;
  workerPhone: string;

  // Project Site
  siteAddress: {
    sector: string;
    city: string;
    locality: string;
    pinCode: string;
  };

  // Scope & Dates
  workDescription: string;
  startDate: string;
  estimatedCompletionDate: string;
  workingHours: string; // e.g. "9:00 AM - 5:00 PM (1 hr lunch)"
  overtimeRatePerHour: number;

  // Financials
  totalAgreedAmount: number;
  materialResponsibility: MaterialResponsibility;
  paymentMode: 'DIRECT_CASH_UPI'; // 100% direct payment
  milestones: MilestoneStage[];

  // Terms & Conditions
  termsAndConditions: string[];

  // Status & Dual Digital Signatures
  status: AgreementStatus;
  customerSignedAt?: string;
  workerSignedAt?: string;
  createdAt: string;
  updatedAt: string;
}

