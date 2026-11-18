/**
 * SMART KAAM 2.0 - Organisation / Company Employer Module Types
 * Rural Labour Bazar LLP
 */

export interface OrganisationRosterEmployee {
  id: string;
  organisationId: string;
  workerUserId?: string; // If registered user
  employeeName: string;
  mobileNumber: string;
  designationOrTrade: string;
  dailyOrMonthlySalary: number;
  salaryType: 'DAILY' | 'MONTHLY';
  shiftTiming: string;
  workSiteAddress: string;
  attendanceRatePercent?: number;
  status: 'ACTIVE' | 'ON_LEAVE' | 'TERMINATED';
  joinedDate: string;
}

export interface OrganisationVacancy {
  id: string;
  organisationId: string;
  organisationName: string;
  jobTitle: string;
  workCategory: string; // 1 of 16 national categories
  briefDescription: string;
  detailedDescription: string;
  workersNeeded: number;
  requiredSkills: string[];
  requiredExperienceYears: number;
  rateType: 'DAILY' | 'HOURLY' | 'MONTHLY' | 'UNIT';
  rateAmount: number;
  rateUnit?: string;
  shiftHours: string;
  contractDuration: string;
  worksiteAddress: string;
  worksiteGpsLocation: {
    latitude: number;
    longitude: number;
    address: string;
  };
  reportingOfficerName: string;
  reportingOfficerContact: string;
  postingFeePaid: number; // e.g. Rs 10 per worker
  validUntil: string;
  status: 'OPEN' | 'IN_REVIEW' | 'ALLOCATED' | 'CLOSED';
  applicantsCount: number;
  createdAt: string;
}

export interface OrganisationProfile {
  id: string;
  userId: string;
  organisationName: string;
  organisationType: 'PRIVATE_LTD' | 'LLP' | 'PROPRIETORSHIP' | 'PARTNERSHIP' | 'PUBLIC_SECTOR' | 'CONTRACTOR_FIRM' | 'NGO' | 'OTHER';
  officePhotoUrl?: string;
  officeGpsLocation: {
    latitude: number;
    longitude: number;
    address: string;
  };
  primaryWorksiteAddress: string;
  primaryWorksiteGpsLocation: {
    latitude: number;
    longitude: number;
    address: string;
  };
  registeringOfficialName: string;
  registeringOfficialDesignation: string;
  officialMobile: string;
  officialEmail: string;
  reportingOfficialIdProofUrl?: string;
  registrationCertificateUrl?: string;
  panNumber: string;
  panDocUrl?: string;
  gstNumber?: string;
  gstDocUrl?: string;
  letterheadDocUrl?: string;
  categoriesNeeded: string[];
  isVerified: boolean;
  registrationFeePaid: number; // Rs 30
  createdAt: string;
  updatedAt: string;
}

