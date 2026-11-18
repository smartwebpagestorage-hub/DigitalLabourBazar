import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import { db, auth } from './firebase';
import { BOQBenchmarkRates, DEFAULT_BOQ_BENCHMARK_RATES } from '../../../shared/types/boqRates';

const SETTINGS_DOC_PATH = 'systemSettings/boq_rates';
const LOCAL_STORAGE_KEY = 'labour_bazar_boq_rates';

class BOQRatesService {
  private rates: BOQBenchmarkRates = { ...DEFAULT_BOQ_BENCHMARK_RATES };
  private listeners: ((rates: BOQBenchmarkRates) => void)[] = [];

  constructor() {
    this.init();
  }

  private safeSetLocal(key: string, val: string) {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        localStorage.setItem(key, val);
      } catch (e) {}
    }
  }

  private init() {
    let cached: string | null = null;
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        cached = localStorage.getItem(LOCAL_STORAGE_KEY);
      } catch (e) {}
    }
    if (cached) {
      try {
        this.rates = JSON.parse(cached);
      } catch (e) {
        this.rates = { ...DEFAULT_BOQ_BENCHMARK_RATES };
      }
    }

    this.startFirestoreSync();
  }

  private startFirestoreSync() {
    try {
      const docRef = doc(db, 'systemSettings', 'boq_rates');
      onSnapshot(
        docRef,
        (docSnap) => {
          if (docSnap.exists()) {
            this.rates = docSnap.data() as BOQBenchmarkRates;
            this.safeSetLocal(LOCAL_STORAGE_KEY, JSON.stringify(this.rates));
            this.notify();
          } else if (auth.currentUser) {
            // Seed initial only when an authenticated user/admin is logged in
            setDoc(docRef, this.rates).catch(() => {});
          }
        },
        () => {
          // Gracefully fallback to local cache/defaults if offline or unauthenticated
        }
      );
    } catch (e) {
      // Gracefully handle any Firestore init error
    }
  }

  public getRates(): BOQBenchmarkRates {
    return { ...this.rates };
  }

  public subscribe(cb: (rates: BOQBenchmarkRates) => void): () => void {
    this.listeners.push(cb);
    cb(this.getRates());
    return () => {
      this.listeners = this.listeners.filter((l) => l !== cb);
    };
  }

  private notify() {
    const r = this.getRates();
    this.listeners.forEach((cb) => cb(r));
  }

  public async updateRates(updates: Partial<BOQBenchmarkRates>, adminEmail?: string): Promise<void> {
    this.rates = {
      ...this.rates,
      ...updates,
      updatedAt: new Date().toISOString(),
      updatedBy: adminEmail || 'Admin'
    };
    this.safeSetLocal(LOCAL_STORAGE_KEY, JSON.stringify(this.rates));
    this.notify();

    try {
      const docRef = doc(db, 'systemSettings', 'boq_rates');
      await setDoc(docRef, this.rates, { merge: true });
    } catch (err) {
      console.error('[BOQRatesService] Error saving BOQ rates to Firestore:', err);
    }
  }
}

export const boqRatesService = new BOQRatesService();
