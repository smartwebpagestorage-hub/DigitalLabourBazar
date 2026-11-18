/**
 * SMART KAAM - Super Admin, KYC Verification, Fraud Detection & Dispute Management Types (Section 18)
 */

export type UserAccountStatus = 'ACTIVE' | 'VERIFIED' | 'SUSPENDED' | 'BANNED' | 'PENDING_APPROVAL';

export const SUPER_ADMIN_EMAIL = 'smart.webpage.storage@gmail.com';

export interface AdminPermissions {
  canManageTabs?: boolean;         // Create/edit/reorder/delete navigation tabs
  canManageRates?: boolean;        // BOQ benchmark rates & material marketplace prices
  canManageCategories?: boolean;   // 16 National categories & trade skills
  canManageUsers?: boolean;        // View, verify, approve, ban/unban workers & employers
  canManageDisputes?: boolean;     // Dispute redressal & fraud tickets
  canViewFinances?: boolean;       // Subscription plans & owner P&L
  canExportBackup?: boolean;       // Download full JSON database backup
}

export type VerificationDocumentType = 
  | 'AADHAAR' 
  | 'VOTER_ID' 
  | 'DRIVING_LICENSE' 
  | 'TRADE_CERTIFICATE' 
  | 'PAN';

export type VerificationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface VerificationRequest {
  id: string;
  userId: string;
  userName: string;
  role: string;
  city: string;
  sector: string;
  documentType: VerificationDocumentType;
  documentNumber: string;
  documentPhotoUrl: string;
  selfPhotoUrl: string;
  status: VerificationStatus;
  rejectionReason?: string;
  verifiedAt?: string;
  verifiedBy?: string;
  createdAt: string;
}

export type DisputeCategory = 
  | 'WORK_QUALITY' 
  | 'PAYMENT_DISAGREEMENT' 
  | 'ABANDONED_WORK' 
  | 'RATE_TAMPERING' 
  | 'BEHAVIOR';

export type DisputeStatus = 'OPEN' | 'UNDER_REVIEW' | 'RESOLVED' | 'DISMISSED';

export interface DisputeTicket {
  id: string;
  ticketNumber: string; // e.g. "SK-DIS-2026-001"
  agreementId?: string;
  complainantId: string;
  complainantName: string;
  complainantRole: string;
  respondentId: string;
  respondentName: string;
  respondentRole: string;
  category: DisputeCategory;
  description: string;
  evidenceUrls?: string[];
  status: DisputeStatus;
  resolutionNotes?: string;
  resolvedAt?: string;
  createdAt: string;
}

export type FraudSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type FraudAlertType = 
  | 'RATE_TAMPERING' 
  | 'DUPLICATE_ACCOUNT' 
  | 'HIGH_DISPUTE_RATE' 
  | 'SUSPICIOUS_ACTIVITY';

export interface FraudAlert {
  id: string;
  alertType: FraudAlertType;
  severity: FraudSeverity;
  targetUserId: string;
  targetUserName: string;
  targetRole: string;
  details: string;
  isDismissed: boolean;
  createdAt: string;
}

export interface CityLocation {
  id: string;
  cityName: string;
  cityNameHi: string;
  state: string;
  isActive: boolean;
  sectorsCount: number;
  isLaunchHub: boolean;
}

export interface AdminDashboardMetrics {
  totalUsers: number;
  totalWorkers: number;
  totalContractors: number;
  totalCustomers: number;
  pendingVerifications: number;
  openDisputes: number;
  activeFraudAlerts: number;
  activeCities: number;
}

