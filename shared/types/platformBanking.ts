/**
 * Platform Official Banking, UPI, Escrow & Dual Payment Mode Configuration
 * Stored in Firestore collection: 'platform_settings', doc: 'banking_config'
 * Transactions logged in: 'platform_transactions'
 */

export type AccountType = 'CURRENT' | 'SAVINGS';
export type PaymentGatewayProvider = 'RAZORPAY' | 'CASHFREE' | 'PAYU' | 'MANUAL_UPI_QR';
export type PayoutMode = 'IMPS' | 'UPI' | 'NEFT' | 'MANUAL_OFFLINE';

export type PaymentSettlementMode = 'ESCROW_COMMISSION' | 'DIRECT_WORKER_SETTLEMENT';

export type TransactionType = 
  | 'INBOUND_SUBSCRIPTION' 
  | 'INBOUND_JOB_FEE' 
  | 'INBOUND_ESCROW' 
  | 'OUTBOUND_WAGE_PAYOUT' 
  | 'DIRECT_PEER_SETTLEMENT'
  | 'OUTBOUND_REFUND';

export type PaymentMethod = 'UPI_QR' | 'UPI_DIRECT' | 'BANK_TRANSFER' | 'ONLINE_GATEWAY' | 'CASH';

export type TransactionStatus = 
  | 'SUCCESS' 
  | 'ESCROW_HOLD' 
  | 'PENDING_VERIFICATION' 
  | 'FAILED' 
  | 'DISPUTED' 
  | 'REFUNDED';

export type DisputeStatus = 'NONE' | 'DISPUTED' | 'RESOLVED_WORKER' | 'RESOLVED_CUSTOMER';

export interface InboundBankConfig {
  accountHolderName: string; // e.g. "Labour Bazar National Marketplace LLP"
  bankName: string; // e.g. "HDFC Bank Ltd."
  accountNumber: string; // e.g. "50200089234190"
  ifscCode: string; // e.g. "HDFC0001234"
  accountType: AccountType;
  branchName: string; // e.g. "Sector 16, Faridabad, Haryana - 121002"
  primaryUpiId: string; // e.g. "labourbazar@hdfcbank"
  upiMerchantName: string; // e.g. "LABOUR BAZAR"
  qrCodeCustomUrl?: string;
  paymentGateway: {
    provider: PaymentGatewayProvider;
    keyId: string;
    keySecret?: string;
    webhookSecret?: string;
    isLiveMode: boolean;
  };
}

export interface OutboundBankConfig {
  disbursementBankName: string;
  disbursementAccountNumber: string;
  disbursementIfsc: string;
  payoutMode: PayoutMode;
  autoPayoutEnabled: boolean;
  dailyDisbursementLimit: number; // in INR
  currentBalance: number; // in INR
}

export interface PlatformBankingConfig {
  id: string; // 'primary_banking'
  settlementMode: PaymentSettlementMode; // 'ESCROW_COMMISSION' (Method 1) | 'DIRECT_WORKER_SETTLEMENT' (Method 2)
  platformCommissionPercent: number; // e.g. 5% default commission
  inbound: InboundBankConfig;
  outbound: OutboundBankConfig;
  updatedAt: string;
  updatedBy: string;
}

export interface PlatformTransaction {
  id: string;
  invoiceNumber: string;
  type: TransactionType;
  amount: number; // Final total gross amount in INR
  baseAmount: number;
  gstAmount: number; // 18% GST where applicable
  paymentMethod: PaymentMethod;
  
  // Parties
  payerId: string;
  payerName: string;
  payerMobile: string;
  payeeId?: string;
  payeeName?: string;
  payeeMobile?: string;
  
  // Reference & Verification
  utrNumber: string; // 12-digit UPI UTR or Bank Reference
  status: TransactionStatus;
  purpose: string; // e.g. "Advance Payment for Stage 1 Brickwork"
  notes?: string;

  // Job & Escrow Specific Details
  agreementId?: string;
  jobTitle?: string;
  grossAmount?: number;
  commissionAmount?: number;
  netWorkerAmount?: number;
  payoutUtr?: string;
  payoutDate?: string;

  // Dispute Management & Auditing
  disputeStatus?: DisputeStatus;
  disputeReason?: string;
  disputeNotes?: string;
  resolvedAt?: string;
  resolvedBy?: string;

  createdAt: string;
  verifiedAt?: string;
  verifiedBy?: string;
}

export const DEFAULT_PLATFORM_BANKING: PlatformBankingConfig = {
  id: 'primary_banking',
  settlementMode: 'ESCROW_COMMISSION', // Method 1 Active by default!
  platformCommissionPercent: 5.0, // 5% platform commission
  inbound: {
    accountHolderName: 'Labour Bazar National Marketplace LLP',
    bankName: 'HDFC Bank Ltd.',
    accountNumber: '50200089234190',
    ifscCode: 'HDFC0001234',
    accountType: 'CURRENT',
    branchName: 'Sector 16, Faridabad, Haryana - 121002',
    primaryUpiId: 'labourbazar@hdfcbank',
    upiMerchantName: 'LABOUR BAZAR',
    paymentGateway: {
      provider: 'RAZORPAY',
      keyId: 'rzp_test_FaridabadLb2026',
      keySecret: '••••••••••••••••',
      isLiveMode: false
    }
  },
  outbound: {
    disbursementBankName: 'HDFC Bank Ltd.',
    disbursementAccountNumber: '50200089234190',
    disbursementIfsc: 'HDFC0001234',
    payoutMode: 'IMPS',
    autoPayoutEnabled: true,
    dailyDisbursementLimit: 500000, // 5 Lakhs INR
    currentBalance: 125000 // 1.25 Lakhs current platform reserve
  },
  updatedAt: new Date().toISOString(),
  updatedBy: 'smart.webpage.storage@gmail.com'
};
