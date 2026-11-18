/**
 * SMART KAAM - Core User & Role Types
 */

export const SUPER_ADMIN_EMAIL = 'smart.webpage.storage@gmail.com';

export type RoleCategory = 
  | 'UNSKILLED'
  | 'SKILLED_TRADE'
  | 'ENGINEERING_ARCHITECTURE'
  | 'CONTRACTING'
  | 'MATERIAL_SUPPLY'
  | 'CONSUMER_SERVICES';

export type RoleCode =
  | 'LABOUR'
  | 'MASON'
  | 'CARPENTER'
  | 'ELECTRICIAN'
  | 'PLUMBER'
  | 'PAINTER'
  | 'WELDER'
  | 'TILE_MARBLE'
  | 'FLOORING'
  | 'POP_WORKER'
  | 'FALSE_CEILING'
  | 'AC_TECHNICIAN'
  | 'CIVIL_ENGINEER'
  | 'ARCHITECT'
  | 'INTERIOR_DESIGNER'
  | 'STRUCTURAL_ENG'
  | 'SITE_SUPERVISOR'
  | 'CONTRACTOR'
  | 'CONSTRUCTION_CO'
  | 'MATERIAL_SUPPLIER'
  | 'CUSTOMER'
  | 'OTHER_PRO'
  | 'ADMIN';

export type UserType = 
  | 'WORKER' 
  | 'LB_GROUP_LEADER'
  | 'LB_SHOPKEEPER'
  | 'EMPLOYER_INDIVIDUAL'
  | 'EMPLOYER_ORGANISATION'
  | 'CUSTOMER' 
  | 'CONTRACTOR' 
  | 'PROFESSIONAL' 
  | 'SUPPLIER' 
  | 'ADMIN'
  | 'SUPER_ADMIN'
  | 'SUPER_TO_SUPER_ADMIN'
  | 'SALES_EXECUTIVE'
  | 'ADMIN_EXECUTIVE'
  | 'SUPPORT_EXECUTIVE'
  | 'ORG_WORKER';

export type ActiveMode = 'WORKER' | 'CUSTOMER';

export type LanguageCode = 'hi' | 'en';

export interface GeoCoordinates {
  latitude: number;
  longitude: number;
  accuracyMeters?: number;
}

export interface UserLocation {
  state: string;          // e.g. "Haryana"
  district: string;       // e.g. "Faridabad"
  city: string;           // e.g. "Faridabad"
  sector: string;         // e.g. "Sector 15"
  locality: string;       // e.g. "Main Market / Block B"
  pinCode: string;        // e.g. "121007"
  geohash: string;        // Geohash string
  coordinates: GeoCoordinates;
  addressConfidential: boolean; // Never expose exact house address publicly
}

export interface UserVerification {
  isPhoneVerified: boolean;
  isEmailVerified: boolean;
  isIdentityVerified: boolean;
  isSkillVerified: boolean;
  badgeType: 'NONE' | 'BRONZE' | 'SILVER' | 'GOLD';
  verifiedAt?: string;
  idProofType?: 'AADHAAR' | 'VOTER_ID' | 'JOB_CARD' | 'AYUSHMAN' | 'PASSPORT' | 'PAN' | 'DRIVING_LICENSE' | 'OTHER';
}

export interface UserProfile {
  id: string;
  fullName: string;
  mobileNumber: string;
  email: string | null;
  photoURL: string | null;
  userType: UserType;
  primaryRole: RoleCode;
  designation?: string;
  secondaryRoles: RoleCode[];
  activeMode: ActiveMode;
  isWorker: boolean;
  isCustomer: boolean;
  isAdmin?: boolean;
  
  location: UserLocation;
  verification: UserVerification;
  preferredLanguage: LanguageCode;
  
  bio?: string;
  experienceYears?: number;
  qualifications?: string[];
  skillsList?: string[];
  serviceRadiusKm?: number;
  ratingAverage?: number;
  ratingCount?: number;
  completedJobsCount?: number;
  
  // Personal details (Used for Super Admin, Admin and verified users)
  fatherName?: string;
  dob?: string;
  qualification?: string;
  houseAddress?: string;

  // SMART KAAM 2.0 - Extended Profile Attributes
  workCategory?: string; // 1 of 16 national categories
  workSpecialities?: string[];
  workRadius?: '5KM' | '10KM' | '25KM' | 'OTHER_CITY' | 'ANYWHERE';
  dailyRate?: number;
  hourlyRate?: number;
  unitRate?: number;
  rateUnit?: string;
  availableHours?: string;
  availabilityType?: 'FULL_TIME' | 'PART_TIME' | 'DAILY' | 'CONTRACTUAL';
  languagesKnown?: string[];
  emergencyContact?: string;
  bankUpiDetails?: { upiId?: string; bankAccount?: string; ifsc?: string; bankName?: string };
  idProofType?: 'AADHAAR' | 'VOTER_ID' | 'JOB_CARD' | 'AYUSHMAN' | 'PASSPORT' | 'PAN' | 'GST' | 'OTHER';
  idProofNumberMasked?: string;
  idProofDocUrl?: string;
  selfiePhotoUrl?: string;
  workplacePhotoUrl?: string;
  shopPhotoUrl?: string;
  workplaceDetails?: string;
  gpsLocation?: { latitude: number; longitude: number; accuracy?: number; address?: string };
  gpsConsentGiven?: boolean;
  groupId?: string;
  organisationId?: string;
  shopkeeperId?: string;
  shopName?: string;
  shopVariety?: string;
  briefSalesItems?: string;
  referralCode?: string;
  referredByShopkeeperId?: string;
  referredByGroupId?: string;
  subRole?: 'SALES_EXEC' | 'ADMIN_EXEC' | 'SUPPORT_EXEC' | 'SUPER_ADMIN' | 'SUPER_TO_SUPER_ADMIN';

  // Admin Approval & Granular Permissions (Assigned exclusively by Super Admin)
  adminStatus?: 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'BANNED';
  adminPermissions?: {
    canManageTabs?: boolean;
    canManageRates?: boolean;
    canManageCategories?: boolean;
    canManageUsers?: boolean;
    canManageDisputes?: boolean;
    canViewFinances?: boolean;
    canExportBackup?: boolean;
  };
  approvedBy?: string;
  approvedAt?: string;

  createdAt: string;
  updatedAt: string;
  isBlocked?: boolean;
}

export interface RegistrationPayload {
  fullName: string;
  mobileNumber: string;
  email?: string;
  password?: string;
  userType?: UserType;
  subRole?: string;
  primaryRole?: RoleCode;
  designation?: string;
  adminSecretVerified?: boolean;
  secondaryRoles?: RoleCode[];
  isWorker: boolean;
  isCustomer: boolean;
  location: UserLocation;
  experienceYears?: number;
  qualifications?: string[];
  skillsList?: string[];
  preferredLanguage: LanguageCode;
  
  // Specific Personal Details (Mandatory for Admin & Super Admin)
  fatherName?: string;
  dob?: string;
  qualification?: string;
  houseAddress?: string;

  // Smart Kaam 2.0 fields
  workCategory?: string;
  workSpecialities?: string[];
  workRadius?: '5KM' | '10KM' | '25KM' | 'OTHER_CITY' | 'ANYWHERE';
  dailyRate?: number;
  hourlyRate?: number;
  unitRate?: number;
  rateUnit?: string;
  availableHours?: string;
  availabilityType?: 'FULL_TIME' | 'PART_TIME' | 'DAILY' | 'CONTRACTUAL';
  languagesKnown?: string[];
  emergencyContact?: string;
  bankUpiDetails?: { upiId?: string; bankAccount?: string; ifsc?: string; bankName?: string };
  idProofType?: 'AADHAAR' | 'VOTER_ID' | 'JOB_CARD' | 'AYUSHMAN' | 'PASSPORT' | 'PAN' | 'GST' | 'OTHER';
  idProofNumberMasked?: string;
  idProofDocUrl?: string;
  selfiePhotoUrl?: string;
  workplacePhotoUrl?: string;
  shopPhotoUrl?: string;
  workplaceDetails?: string;
  gpsLocation?: { latitude: number; longitude: number; accuracy?: number; address?: string };
  gpsConsentGiven?: boolean;
  referralCode?: string;
  referredByShopkeeperId?: string;
  referredByGroupId?: string;
  organisationName?: string;
  shopName?: string;
  groupName?: string;
  shopVariety?: string;
  briefSalesItems?: string;
}

