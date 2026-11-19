import { doc, getDoc, setDoc, collection, onSnapshot, updateDoc } from 'firebase/firestore';
import { db } from './firebase';
import { 
  PlatformBankingConfig, 
  DEFAULT_PLATFORM_BANKING, 
  PlatformTransaction,
  PaymentSettlementMode,
  TransactionStatus
} from '../../../shared/types/platformBanking';

const STORAGE_KEY_BANKING = 'labour_bazar_banking_config';
const STORAGE_KEY_TRANSACTIONS = 'labour_bazar_platform_transactions';
const STORAGE_KEY_BANKING_CLEANED = 'smart_kaam_banking_cleaned';

export const INITIAL_DEMO_TRANSACTIONS: PlatformTransaction[] = [
  {
    id: 'tx_escrow_201',
    invoiceNumber: 'INV-LB-2026-0091',
    type: 'INBOUND_ESCROW',
    amount: 6000,
    baseAmount: 6000,
    gstAmount: 0,
    paymentMethod: 'UPI_QR',
    payerId: 'cust_amit_sharma',
    payerName: 'Amit Sharma (अमित शर्मा)',
    payerMobile: '9810987654',
    payeeId: 'wkr_rajesh_mason',
    payeeName: 'Rajesh Mistri (राजेश मिस्त्री)',
    payeeMobile: '8700383426',
    utrNumber: '423189023412',
    status: 'ESCROW_HOLD',
    purpose: 'Advance for Stage 1 Foundation Brickwork',
    agreementId: 'SK-AGR-2026-042',
    jobTitle: 'Residential House Construction - Sector 15',
    grossAmount: 6000,
    commissionAmount: 300, // 5% of 6000
    netWorkerAmount: 5700,
    disputeStatus: 'NONE',
    notes: 'Safely held in platform escrow. Release upon stage completion.',
    createdAt: new Date(Date.now() - 3600000 * 20).toISOString(),
    verifiedAt: new Date(Date.now() - 3600000 * 19).toISOString(),
    verifiedBy: 'smart.webpage.storage@gmail.com'
  },
  {
    id: 'tx_escrow_202',
    invoiceNumber: 'INV-LB-2026-0092',
    type: 'INBOUND_ESCROW',
    amount: 4500,
    baseAmount: 4500,
    gstAmount: 0,
    paymentMethod: 'UPI_DIRECT',
    payerId: 'cust_sunita_devi',
    payerName: 'Sunita Devi (सुनीता देवी)',
    payerMobile: '9988776655',
    payeeId: 'wkr_ramesh_painter',
    payeeName: 'Ramesh Painter (रमेश पेंटर)',
    payeeMobile: '9876543210',
    utrNumber: '439912093481',
    status: 'SUCCESS',
    purpose: 'Advance for 3BHK Wall Putty & Plastic Paint',
    agreementId: 'SK-AGR-2026-048',
    jobTitle: 'Interior Painting - Sector 16',
    grossAmount: 4500,
    commissionAmount: 225, // 5% of 4500
    netWorkerAmount: 4275,
    payoutUtr: 'PAY-43991209999',
    payoutDate: new Date(Date.now() - 3600000 * 2).toISOString(),
    disputeStatus: 'NONE',
    notes: 'Work inspected and verified. Net amount disbursed to worker UPI.',
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
    verifiedAt: new Date(Date.now() - 3600000 * 47).toISOString(),
    verifiedBy: 'smart.webpage.storage@gmail.com'
  },
  {
    id: 'tx_escrow_203',
    invoiceNumber: 'INV-LB-2026-0093',
    type: 'INBOUND_ESCROW',
    amount: 3500,
    baseAmount: 3500,
    gstAmount: 0,
    paymentMethod: 'UPI_QR',
    payerId: 'cust_rahul_builders',
    payerName: 'Rahul Builders (राहुल बिल्डर्स)',
    payerMobile: '9811223399',
    payeeId: 'wkr_kallu_helper',
    payeeName: 'Kallu Ram Helper (कल्लू राम)',
    payeeMobile: '9711882233',
    utrNumber: '431189992014',
    status: 'DISPUTED',
    purpose: 'Trench Excavation Advance',
    agreementId: 'SK-AGR-2026-051',
    jobTitle: 'Plot Leveling & Trenching - Ballabgarh',
    grossAmount: 3500,
    commissionAmount: 175,
    netWorkerAmount: 3325,
    disputeStatus: 'DISPUTED',
    disputeReason: 'Customer reported worker delayed site arrival by 2 days.',
    disputeNotes: 'Under review by Admin dispute team.',
    notes: 'Escrow frozen pending mediation.',
    createdAt: new Date(Date.now() - 3600000 * 10).toISOString()
  },
  {
    id: 'tx_sub_101',
    invoiceNumber: 'INV-LB-2026-0041',
    type: 'INBOUND_SUBSCRIPTION',
    amount: 589,
    baseAmount: 499,
    gstAmount: 90,
    paymentMethod: 'UPI_QR',
    payerId: 'user_ramesh_mason',
    payerName: 'Rajesh Mistri (राजेश)',
    payerMobile: '8700383426',
    utrNumber: '423189023412',
    status: 'SUCCESS',
    purpose: 'Mason Monthly Pro Verified Membership',
    createdAt: new Date(Date.now() - 3600000 * 72).toISOString(),
    verifiedAt: new Date(Date.now() - 3600000 * 71).toISOString(),
    verifiedBy: 'smart.webpage.storage@gmail.com'
  }
];

class PlatformBankingService {
  private config: PlatformBankingConfig;
  private transactions: PlatformTransaction[] = [];
  private listeners: (() => void)[] = [];

  constructor() {
    this.config = this.loadConfigFromStorage();
    this.transactions = this.loadTransactionsFromStorage();
    this.initFirestoreSync();
  }

  private safeGetItem(key: string): string | null {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        return localStorage.getItem(key);
      } catch (e) {
        return null;
      }
    }
    return null;
  }

  private safeSetItem(key: string, value: string): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        localStorage.setItem(key, value);
      } catch (e) {
        // ignore storage errors
      }
    }
  }

  private loadConfigFromStorage(): PlatformBankingConfig {
    try {
      const data = this.safeGetItem(STORAGE_KEY_BANKING);
      if (data) {
        const parsed = JSON.parse(data);
        return {
          ...DEFAULT_PLATFORM_BANKING,
          ...parsed,
          settlementMode: parsed.settlementMode || 'ESCROW_COMMISSION',
          platformCommissionPercent: parsed.platformCommissionPercent || 5.0
        };
      }
    } catch (e) {
      console.warn('Failed to parse banking config from storage', e);
    }
    return { ...DEFAULT_PLATFORM_BANKING };
  }

  private loadTransactionsFromStorage(): PlatformTransaction[] {
    try {
      const isCleaned = this.safeGetItem(STORAGE_KEY_BANKING_CLEANED);
      if (isCleaned === 'true') {
        return [];
      }
      const data = this.safeGetItem(STORAGE_KEY_TRANSACTIONS);
      if (data) {
        return JSON.parse(data);
      }
    } catch (e) {
      console.warn('Failed to parse transactions from storage', e);
    }
    
    // Initial demo transactions for both Escrow, Payouts, Subscriptions & Disputes
    return [...INITIAL_DEMO_TRANSACTIONS];
  }

  /**
   * Purge all mock/test transactions for clean production start
   */
  public clearAllMockData(): void {
    this.transactions = [];
    this.safeSetItem(STORAGE_KEY_TRANSACTIONS, JSON.stringify([]));
    this.safeSetItem(STORAGE_KEY_BANKING_CLEANED, 'true');
    this.notifyListeners();
  }

  /**
   * Load initial high-fidelity demo transactions for testing
   */
  public seedDemoData(): void {
    this.transactions = [...INITIAL_DEMO_TRANSACTIONS];
    this.safeSetItem(STORAGE_KEY_TRANSACTIONS, JSON.stringify(this.transactions));
    this.safeSetItem(STORAGE_KEY_BANKING_CLEANED, 'false');
    this.notifyListeners();
  }

  /**
   * Delete an individual transaction
   */
  public deleteTransaction(txId: string): void {
    this.transactions = this.transactions.filter((t) => t.id !== txId);
    this.safeSetItem(STORAGE_KEY_TRANSACTIONS, JSON.stringify(this.transactions));
    this.notifyListeners();
  }

  private initFirestoreSync() {
    try {
      const configDoc = doc(db, 'platform_settings', 'banking_config');
      onSnapshot(configDoc, (snap) => {
        if (snap.exists()) {
          const d = snap.data() as PlatformBankingConfig;
          this.config = {
            ...DEFAULT_PLATFORM_BANKING,
            ...d,
            settlementMode: d.settlementMode || 'ESCROW_COMMISSION',
            platformCommissionPercent: d.platformCommissionPercent || 5.0
          };
          this.safeSetItem(STORAGE_KEY_BANKING, JSON.stringify(this.config));
          this.notifyListeners();
        }
      }, () => {
        // Silently use cached local storage for guests / non-admin visitors
      });

      const txCol = collection(db, 'platform_transactions');
      onSnapshot(txCol, (snap) => {
        if (!snap.empty) {
          const list: PlatformTransaction[] = [];
          snap.forEach((d) => list.push({ id: d.id, ...d.data() } as PlatformTransaction));
          list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          this.transactions = list;
          this.safeSetItem(STORAGE_KEY_TRANSACTIONS, JSON.stringify(this.transactions));
          this.notifyListeners();
        }
      }, () => {
        // Silently use cached local storage for guests / non-admin visitors
      });
    } catch {
      // In-memory fallback
    }
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notifyListeners() {
    this.listeners.forEach((l) => l());
  }

  public getBankingConfig(): PlatformBankingConfig {
    return { ...this.config };
  }

  public getConfig(): PlatformBankingConfig {
    return this.getBankingConfig();
  }

  public getSettlementMode(): PaymentSettlementMode {
    return this.config.settlementMode || 'ESCROW_COMMISSION';
  }

  public getCommissionPercent(): number {
    return this.config.platformCommissionPercent || 5.0;
  }

  public async toggleSettlementMode(mode: PaymentSettlementMode, adminEmail: string): Promise<PlatformBankingConfig> {
    const updated: PlatformBankingConfig = {
      ...this.config,
      settlementMode: mode,
      updatedAt: new Date().toISOString(),
      updatedBy: adminEmail
    };
    return await this.updateBankingConfig(updated, adminEmail);
  }

  public async updateCommissionPercent(percent: number, adminEmail: string): Promise<PlatformBankingConfig> {
    const updated: PlatformBankingConfig = {
      ...this.config,
      platformCommissionPercent: percent,
      updatedAt: new Date().toISOString(),
      updatedBy: adminEmail
    };
    return await this.updateBankingConfig(updated, adminEmail);
  }

  public async updateBankingConfig(newConfig: PlatformBankingConfig, adminEmail: string): Promise<PlatformBankingConfig> {
    const updated: PlatformBankingConfig = {
      ...newConfig,
      updatedAt: new Date().toISOString(),
      updatedBy: adminEmail
    };
    this.config = updated;
    this.safeSetItem(STORAGE_KEY_BANKING, JSON.stringify(updated));
    this.notifyListeners();

    try {
      const configDoc = doc(db, 'platform_settings', 'banking_config');
      await setDoc(configDoc, updated);
    } catch (e) {
      console.warn('Could not save banking config to Firestore directly:', e);
    }
    return updated;
  }

  public getAllTransactions(): PlatformTransaction[] {
    return [...this.transactions];
  }

  public getTransactions(): PlatformTransaction[] {
    return this.getAllTransactions();
  }

  public async recordTransaction(payload: Omit<PlatformTransaction, 'id' | 'createdAt' | 'invoiceNumber'>): Promise<PlatformTransaction> {
    const timestamp = Date.now();
    const invoiceNumber = `INV-LB-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    
    // Auto-compute commission & net worker amount for Escrow advance
    const commPercent = this.config.platformCommissionPercent || 5.0;
    const isEscrow = payload.type === 'INBOUND_ESCROW';
    const gross = payload.grossAmount || payload.amount;
    const comm = isEscrow ? Math.round(gross * (commPercent / 100)) : (payload.commissionAmount || 0);
    const netWorker = isEscrow ? (gross - comm) : (payload.netWorkerAmount || gross);

    const tx: PlatformTransaction = {
      ...payload,
      id: `tx_${timestamp}`,
      invoiceNumber,
      grossAmount: gross,
      commissionAmount: comm,
      netWorkerAmount: netWorker,
      createdAt: new Date().toISOString()
    };

    this.transactions = [tx, ...this.transactions];
    this.safeSetItem(STORAGE_KEY_TRANSACTIONS, JSON.stringify(this.transactions));
    this.notifyListeners();

    try {
      const txDoc = doc(db, 'platform_transactions', tx.id);
      await setDoc(txDoc, tx);
    } catch (e) {
      console.warn('Could not save transaction to Firestore:', e);
    }

    return tx;
  }

  public async verifyTransaction(txId: string, verifiedBy: string, status: TransactionStatus = 'SUCCESS'): Promise<PlatformTransaction | undefined> {
    let updatedTx: PlatformTransaction | undefined;
    this.transactions = this.transactions.map((tx) => {
      if (tx.id === txId) {
        updatedTx = {
          ...tx,
          status,
          verifiedAt: new Date().toISOString(),
          verifiedBy
        };
        return updatedTx;
      }
      return tx;
    });

    this.safeSetItem(STORAGE_KEY_TRANSACTIONS, JSON.stringify(this.transactions));
    this.notifyListeners();

    try {
      const txDoc = doc(db, 'platform_transactions', txId);
      await updateDoc(txDoc, {
        status,
        verifiedAt: new Date().toISOString(),
        verifiedBy
      });
    } catch (e) {
      console.warn('Could not update transaction in Firestore:', e);
    }

    return updatedTx;
  }

  /**
   * Disburse net escrow amount to worker after milestone / work is completed
   */
  public async releaseWorkerPayout(txId: string, payoutUtr: string, adminEmail: string): Promise<PlatformTransaction | undefined> {
    const now = new Date().toISOString();
    let updatedTx: PlatformTransaction | undefined;
    this.transactions = this.transactions.map((tx) => {
      if (tx.id === txId) {
        updatedTx = {
          ...tx,
          status: 'SUCCESS',
          payoutUtr: payoutUtr.trim() || `PAY-UPI-${Date.now().toString().slice(-8)}`,
          payoutDate: now,
          verifiedAt: now,
          verifiedBy: adminEmail,
          notes: `${tx.notes ? tx.notes + ' | ' : ''}Net payout ₹${tx.netWorkerAmount} released to worker.`
        };
        return updatedTx;
      }
      return tx;
    });

    this.safeSetItem(STORAGE_KEY_TRANSACTIONS, JSON.stringify(this.transactions));
    this.notifyListeners();

    try {
      const txDoc = doc(db, 'platform_transactions', txId);
      await updateDoc(txDoc, {
        status: 'SUCCESS',
        payoutUtr: payoutUtr.trim(),
        payoutDate: now,
        verifiedAt: now,
        verifiedBy: adminEmail
      });
    } catch (e) {
      console.warn('Could not update payout in Firestore:', e);
    }

    return updatedTx;
  }

  /**
   * Flag transaction as Disputed by Customer or Worker
   */
  public async markDispute(txId: string, reason: string, adminEmail: string): Promise<PlatformTransaction | undefined> {
    let updatedTx: PlatformTransaction | undefined;
    this.transactions = this.transactions.map((tx) => {
      if (tx.id === txId) {
        updatedTx = {
          ...tx,
          status: 'DISPUTED',
          disputeStatus: 'DISPUTED',
          disputeReason: reason,
          notes: `Dispute opened on ${new Date().toLocaleDateString('hi-IN')}: ${reason}`
        };
        return updatedTx;
      }
      return tx;
    });

    this.safeSetItem(STORAGE_KEY_TRANSACTIONS, JSON.stringify(this.transactions));
    this.notifyListeners();

    try {
      const txDoc = doc(db, 'platform_transactions', txId);
      await updateDoc(txDoc, {
        status: 'DISPUTED',
        disputeStatus: 'DISPUTED',
        disputeReason: reason
      });
    } catch (e) {
      console.warn('Could not mark dispute in Firestore:', e);
    }

    return updatedTx;
  }

  /**
   * Resolve Dispute: either Release to Worker or Refund to Customer
   */
  public async resolveDispute(
    txId: string, 
    resolution: 'RESOLVED_WORKER' | 'RESOLVED_CUSTOMER', 
    notes: string, 
    adminEmail: string
  ): Promise<PlatformTransaction | undefined> {
    const now = new Date().toISOString();
    const isWorkerWin = resolution === 'RESOLVED_WORKER';
    const newStatus: TransactionStatus = isWorkerWin ? 'SUCCESS' : 'REFUNDED';
    let updatedTx: PlatformTransaction | undefined;

    this.transactions = this.transactions.map((tx) => {
      if (tx.id === txId) {
        updatedTx = {
          ...tx,
          status: newStatus,
          disputeStatus: resolution,
          disputeNotes: notes,
          resolvedAt: now,
          resolvedBy: adminEmail,
          payoutDate: isWorkerWin ? now : undefined,
          notes: `Dispute resolved (${resolution}): ${notes}`
        };
        return updatedTx;
      }
      return tx;
    });

    this.safeSetItem(STORAGE_KEY_TRANSACTIONS, JSON.stringify(this.transactions));
    this.notifyListeners();

    try {
      const txDoc = doc(db, 'platform_transactions', txId);
      await updateDoc(txDoc, {
        status: newStatus,
        disputeStatus: resolution,
        disputeNotes: notes,
        resolvedAt: now,
        resolvedBy: adminEmail
      });
    } catch (e) {
      console.warn('Could not resolve dispute in Firestore:', e);
    }

    return updatedTx;
  }

  /**
   * Export transactions to Microsoft Excel compatible UTF-8 CSV
   */
  public exportToCsv(transactionsList: PlatformTransaction[], fileNamePrefix: string = 'DigitalLabourBazar_Payments'): string | void {
    if (!transactionsList || transactionsList.length === 0) {
      if (typeof window !== 'undefined' && window.alert) {
        window.alert('एक्सपोर्ट के लिए कोई रिकॉर्ड उपलब्ध नहीं है।');
      }
      return;
    }

    const headers = [
      'Invoice / Ref No',
      'Date & Time',
      'Transaction Type',
      'Customer (Payer)',
      'Customer Mobile',
      'Worker (Payee)',
      'Worker Mobile',
      'Job / Project Ref',
      'Gross Amount (INR)',
      'Platform Commission (INR)',
      'Net Worker Amount (INR)',
      'Payment Method',
      'Customer Bank UTR',
      'Worker Payout UTR',
      'Status',
      'Dispute Status',
      'Notes'
    ];

    const rows = transactionsList.map((t) => [
      `"${t.invoiceNumber}"`,
      `"${new Date(t.createdAt).toLocaleString('en-IN')}"`,
      `"${t.type}"`,
      `"${(t.payerName || '').replace(/"/g, '""')}"`,
      `"${t.payerMobile || ''}"`,
      `"${(t.payeeName || '').replace(/"/g, '""')}"`,
      `"${t.payeeMobile || ''}"`,
      `"${(t.jobTitle || t.agreementId || t.purpose || '').replace(/"/g, '""')}"`,
      t.grossAmount || t.amount,
      t.commissionAmount || 0,
      t.netWorkerAmount || t.amount,
      `"${t.paymentMethod}"`,
      `"${t.utrNumber || ''}"`,
      `"${t.payoutUtr || ''}"`,
      `"${t.status}"`,
      `"${t.disputeStatus || 'NONE'}"`,
      `"${(t.notes || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
      try {
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `${fileNamePrefix}_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      } catch (e) {
        console.warn('Could not trigger browser download:', e);
      }
    }
    return csvContent;
  }

  /**
   * Generates standard NPCI UPI URI string
   */
  public generateUpiUri(amount: number, purpose: string, orderRef?: string): string {
    const pa = this.config.inbound.primaryUpiId;
    const pn = encodeURIComponent(this.config.inbound.upiMerchantName);
    const am = amount.toFixed(2);
    const tn = encodeURIComponent(`${purpose} ${orderRef ? `(Ref: ${orderRef})` : ''}`.trim());
    return `upi://pay?pa=${pa}&pn=${pn}&am=${am}&cu=INR&tn=${tn}`;
  }
}

export const platformBankingService = new PlatformBankingService();
