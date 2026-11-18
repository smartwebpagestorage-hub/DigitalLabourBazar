/**
 * SMART KAAM - Monetization, Subscriptions, Featured Listings & Owner Accounting Types (Sections 16 & 17)
 */

export type MonetizationMode = 'FREE_LAUNCH_MODE' | 'MONETIZATION_ACTIVE';

export type SubscriptionTier = 'FREE' | 'SILVER' | 'GOLD' | 'PLATINUM';

export type TargetAudience = 'WORKER' | 'CONTRACTOR' | 'SUPPLIER' | 'ALL';

export type BillingCycle = 'MONTHLY' | 'YEARLY';

export interface SubscriptionPlan {
  id: string;
  tier: SubscriptionTier;
  name: string;
  nameHi: string;
  targetRole: TargetAudience;
  priceMonthly: number;
  priceYearly: number;
  bidsPerMonth: number; // -1 for unlimited
  features: string[];
  featuresHi: string[];
  badge: string;
  isPopular?: boolean;
}

export interface UserSubscription {
  id: string;
  userId: string;
  userName: string;
  userRole: string;
  planId: string;
  tier: SubscriptionTier;
  billingCycle: BillingCycle;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  status: 'ACTIVE' | 'EXPIRED' | 'CANCELLED';
  amountPaid: number;
  gstPaid: number;
  paymentMode: 'UPI' | 'CARD' | 'NETBANKING' | 'FREE_LAUNCH';
  transactionRef: string;
  createdAt: string;
}

export interface FeaturedListing {
  id: string;
  userId: string;
  userName: string;
  role: string;
  sector: string;
  city: string;
  startDate: string;
  endDate: string;
  durationDays: number;
  costPerDay: number;
  totalCost: number;
  status: 'ACTIVE' | 'EXPIRED';
  boostRank: number; // multiplier for search sorting
  createdAt: string;
}

export type TransactionType = 'REVENUE' | 'EXPENSE';

export type RevenueSource = 
  | 'SUBSCRIPTION' 
  | 'FEATURED_LISTING' 
  | 'COMMISSION' 
  | 'VERIFICATION_BADGE' 
  | 'ADVERTISEMENT';

export type ExpenseCategory = 
  | 'SERVER_INFRA' 
  | 'SMS_OTP' 
  | 'MAPS_API' 
  | 'MARKETING_FARIDABAD' 
  | 'STAFF_OPERATIONS' 
  | 'LEGAL_COMPLIANCE';

export interface FinancialRecord {
  id: string;
  type: TransactionType;
  sourceOrCategory: RevenueSource | ExpenseCategory | string;
  description: string;
  amount: number;
  gstRate: number; // default 18%
  gstAmount: number;
  netAmount: number;
  date: string; // YYYY-MM-DD
  paymentRef: string;
  createdAt: string;
}

export interface MonetizationSettings {
  mode: MonetizationMode;
  freeBidsPerMonth: number;
  commissionPercentage: number;
  featuredListingRatePerDay: number;
  verificationBadgeFee: number;
  gstPercentage: number;
  launchCity: string;
  updatedAt: string;
}

export interface OwnerFinancialSummary {
  totalGrossRevenue: number;
  totalGstCollected: number;
  totalNetRevenue: number;
  totalExpenses: number;
  netProfit: number;
  revenueBySource: Record<string, number>;
  expensesByCategory: Record<string, number>;
  activeSubscriptionsCount: number;
  activeFeaturedListingsCount: number;
}

