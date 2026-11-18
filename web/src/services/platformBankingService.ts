import { doc, getDoc, setDoc, collection, onSnapshot, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';
import { 
  PlatformBankingConfig, 
  DEFAULT_PLATFORM_BANKING, 
  PlatformTransaction 
} from '../../../shared/types/platformBanking';

const STORAGE_KEY_BANKING = 'labour_bazar_banking_config';
const STORAGE_KEY_TRANSACTIONS = 'labour_bazar_platform_transactions';

class PlatformBankingService {
  private config: PlatformBankingConfig;
  private transactions: PlatformTransaction[] = [];
  private listeners: (() => void)[] = [];

  constructor() {
    this.config = this.loadConfigFromStorage();
    this.transactions = this.loadTransactionsFromStorage();
    this.initFirestoreSync();
  }

  private loadConfigFromStorage(): PlatformBankingConfig {
    try {
      const data = localStorage.getItem(STORAGE_KEY_BANKING);
      if (data) {
        return JSON.parse(data);
      }
    } catch (e) {
      console.warn('Failed to parse banking config from localStorage', e);
    }
    return DEFAULT_PLATFORM_BANKING;
  }

  private loadTransactionsFromStorage(): PlatformTransaction[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY_TRANSACTIONS);
      if (data) {
        return JSON.parse(data);
      }
    } catch (e) {
      console.warn('Failed to parse transactions from localStorage', e);
    }
    // Default initial transactions
    return [
      {
        id: 'tx_sub_101',
        invoiceNumber: 'INV-LB-2026-0041',
        type: 'INBOUND_SUBSCRIPTION',
        amount: 589, // 499 + 18% GST (90)
        baseAmount: 499,
        gstAmount: 90,
        paymentMethod: 'UPI_QR',
        payerId: 'user_ramesh_mason',
        payerName: 'Ramesh Kumar Mistri',
        payerMobile: '9811223344',
        utrNumber: '423189023412',
        status: 'SUCCESS',
        purpose: 'Mason Monthly Pro Verified Membership',
        createdAt: new Date(Date.now() - 3600000 * 24 * 2).toISOString(),
        verifiedAt: new Date(Date.now() - 3600000 * 24 * 2 + 180000).toISOString(),
        verifiedBy: 'smart.webpage.storage@gmail.com'
      },
      {
        id: 'tx_payout_102',
        invoiceNumber: 'PAY-LB-2026-0082',
        type: 'OUTBOUND_WAGE_PAYOUT',
        amount: 850,
        baseAmount: 850,
        gstAmount: 0,
        paymentMethod: 'BANK_TRANSFER',
        payerId: 'platform_system',
        payerName: 'Labour Bazar Escrow',
        payerMobile: '1800522687',
        payeeId: 'user_kallu_helper',
        payeeName: 'Kallu Ram Helper',
        utrNumber: '423199120934',
        status: 'SUCCESS',
        purpose: 'Direct Daily Wage Release (Site Sector 15)',
        createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
        verifiedAt: new Date(Date.now() - 3600000 * 12 + 60000).toISOString(),
        verifiedBy: 'Automated IMPS Engine'
      }
    ];
  }

  private initFirestoreSync() {
    try {
      const configDoc = doc(db, 'platform_settings', 'banking_config');
      onSnapshot(configDoc, (snap) => {
        if (snap.exists()) {
          this.config = snap.data() as PlatformBankingConfig;
          localStorage.setItem(STORAGE_KEY_BANKING, JSON.stringify(this.config));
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
          localStorage.setItem(STORAGE_KEY_TRANSACTIONS, JSON.stringify(this.transactions));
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

  public async updateBankingConfig(newConfig: PlatformBankingConfig, adminEmail: string): Promise<void> {
    const updated: PlatformBankingConfig = {
      ...newConfig,
      updatedAt: new Date().toISOString(),
      updatedBy: adminEmail
    };
    this.config = updated;
    localStorage.setItem(STORAGE_KEY_BANKING, JSON.stringify(updated));
    this.notifyListeners();

    try {
      const configDoc = doc(db, 'platform_settings', 'banking_config');
      await setDoc(configDoc, updated);
    } catch (e) {
      console.warn('Could not save banking config to Firestore directly:', e);
    }
  }

  public getAllTransactions(): PlatformTransaction[] {
    return [...this.transactions];
  }

  public async recordTransaction(payload: Omit<PlatformTransaction, 'id' | 'createdAt' | 'invoiceNumber'>): Promise<PlatformTransaction> {
    const timestamp = Date.now();
    const invoiceNumber = `INV-LB-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const tx: PlatformTransaction = {
      ...payload,
      id: `tx_${timestamp}`,
      invoiceNumber,
      createdAt: new Date().toISOString()
    };

    this.transactions = [tx, ...this.transactions];
    localStorage.setItem(STORAGE_KEY_TRANSACTIONS, JSON.stringify(this.transactions));
    this.notifyListeners();

    try {
      const txDoc = doc(db, 'platform_transactions', tx.id);
      await setDoc(txDoc, tx);
    } catch (e) {
      console.warn('Could not save transaction to Firestore:', e);
    }

    return tx;
  }

  public async verifyTransaction(txId: string, verifiedBy: string, status: 'SUCCESS' | 'FAILED' = 'SUCCESS'): Promise<void> {
    this.transactions = this.transactions.map((tx) => {
      if (tx.id === txId) {
        return {
          ...tx,
          status,
          verifiedAt: new Date().toISOString(),
          verifiedBy
        };
      }
      return tx;
    });

    localStorage.setItem(STORAGE_KEY_TRANSACTIONS, JSON.stringify(this.transactions));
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

