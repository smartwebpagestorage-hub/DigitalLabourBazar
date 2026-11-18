/**
 * Platform Official Banking, UPI & Payment Gateway Configuration
 * Stored in Firestore collection: 'platform_settings', doc: 'banking_config'
 * Transactions logged in: 'platform_transactions'
 */

export type AccountType = 'CURRENT' | 'SAVINGS';
export type PaymentGatewayProvider = 'RAZORPAY' | 'CASHFREE' | 'PAYU' | 'MANUAL_UPI_QR';
export type PayoutMode = 'IMPS' | 'UPI' | 'NEFT' | 'MANUAL_OFFLINE';
export type TransactionType = 
  | 'INBOUND_SUBSCRIPTION' 
  | 'INBOUND_JOB_FEE' 
  | 'INBOUND_ESCROW' 
  | 'OUTBOUND_WAGE_PAYOUT' 
  | 'OUTBOUND_REFUND';

export type PaymentMethod = 'UPI_QR' | 'UPI_DIRECT' | 'BANK_TRANSFER' | 'ONLINE_GATEWAY' | 'CASH';
export type TransactionStatus = 'SUCCESS' | 'PENDING_VERIFICATION' | 'FAILED' | 'REFUNDED';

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
  inbound: InboundBankConfig;
  outbound: OutboundBankConfig;
  updatedAt: string;
  updatedBy: string;
}

export interface PlatformTransaction {
  id: string;
  invoiceNumber: string;
  type: TransactionType;
  amount: number; // Final total amount in INR
  baseAmount: number;
  gstAmount: number; // 18% GST where applicable
  paymentMethod: PaymentMethod;
  payerId: string;
  payerName: string;
  payerMobile: string;
  payeeId?: string;
  payeeName?: string;
  utrNumber: string; // 12-digit UPI UTR or Bank Reference
  status: TransactionStatus;
  purpose: string; // e.g. "Contractor Pro Subscription (1 Month)"
  notes?: string;
  createdAt: string;
  verifiedAt?: string;
  verifiedBy?: string;
}

export const DEFAULT_PLATFORM_BANKING: PlatformBankingConfig = {
  id: 'primary_banking',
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

