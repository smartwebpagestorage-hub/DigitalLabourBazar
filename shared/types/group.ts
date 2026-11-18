/**
 * SMART KAAM 2.0 - LB Group Leader Module Types (2 to 20 Workers)
 * Rural Labour Bazar LLP
 */

export interface GroupMemberWorker {
  id: string;
  workerId: string;
  fullName: string;
  mobileNumber: string;
  skillSpeciality: string;
  experienceYears: number;
  ratePerDay: number;
  ratePerUnit?: number;
  rateUnit?: string;
  isAvailable: boolean;
  joinedAt: string;
  aadhaarOrIdMasked?: string;
}

export interface LBGroup {
  id: string;
  leaderId: string;
  groupName: string;
  uniqueGroupId: string; // e.g. "LBG-FBD-1002"
  referralCode: string;
  serviceArea: string;
  workSpeciality: string;
  experienceYears: number;
  ratePerDay: number;
  ratePerUnit?: number;
  rateUnit?: string;
  preferredRadius: '5KM' | '10KM' | '25KM' | 'OTHER_CITY' | 'ANYWHERE';
  members: GroupMemberWorker[]; // 2 to 20 workers
  maxMembers: number; // 20
  minMembers: number; // 2
  isAvailable: boolean;
  totalCompletedJobs: number;
  createdAt: string;
  updatedAt: string;
}

export interface GroupJobApplication {
  id: string;
  groupId: string;
  groupName: string;
  leaderId: string;
  jobId: string;
  jobTitle: string;
  assignedWorkerIds: string[];
  workerCount: number;
  totalDailyRate: number;
  proposedBudget: number;
  feePaidPerWorker: number; // e.g. Rs 10 per worker
  totalApplicationFeePaid: number;
  validUntil: string; // 20 days validity
  status: 'APPLIED' | 'SHORTLISTED' | 'ACCEPTED' | 'REJECTED' | 'COMPLETED';
  createdAt: string;
}

