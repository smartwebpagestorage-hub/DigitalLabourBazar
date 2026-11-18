/**
 * SMART KAAM 2.0 - System Settings Service
 * Manages configurable pricing, charges, commissions, and platform parameters.
 */

import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import { db, auth } from './firebase';
import { PlatformPricingSettings } from '../../../shared/types/pricingSettings';
import { DEFAULT_PLATFORM_PRICING } from '../../../shared/constants/defaultSettings';

const SETTINGS_LOCAL_KEY = 'smart_kaam_platform_pricing';

class SystemSettingsService {
  private settings: PlatformPricingSettings = { ...DEFAULT_PLATFORM_PRICING };
  private listeners: ((settings: PlatformPricingSettings) => void)[] = [];
  private isFirestoreSynced: boolean = false;
  private unsubscribe: (() => void) | null = null;

  constructor() {
    this.initSettings();
  }

  private initSettings() {
    // 1. Initial quick load from local cache
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const stored = localStorage.getItem(SETTINGS_LOCAL_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed && parsed.worker && parsed.employerIndividual) {
            this.settings = { ...DEFAULT_PLATFORM_PRICING, ...parsed };
          }
        }
      }
    } catch {
      this.settings = { ...DEFAULT_PLATFORM_PRICING };
    }
    this.notify();

    // 2. Real-time Firebase Firestore Sync for system settings (Browser only)
    if (typeof window !== 'undefined') {
      try {
        const settingsDocRef = doc(db, 'systemSettings', 'pricing');
        this.unsubscribe = onSnapshot(settingsDocRef, async (docSnap) => {
          if (docSnap.exists()) {
            this.settings = { ...DEFAULT_PLATFORM_PRICING, ...(docSnap.data() as PlatformPricingSettings) };
            this.isFirestoreSynced = true;
            this.saveToCache();
            this.notify();
          } else if (!this.isFirestoreSynced && auth.currentUser) {
            // Document does not exist in Firestore yet: seed default settings only if authenticated
            try {
              await setDoc(settingsDocRef, DEFAULT_PLATFORM_PRICING);
              this.isFirestoreSynced = true;
            } catch (err) {
              // Fallback gracefully
            }
          }
        }, () => {
          // Graceful handling without console spam
        });
      } catch (err) {
        // Fallback gracefully
      }
    }
  }

  private saveToCache() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(SETTINGS_LOCAL_KEY, JSON.stringify(this.settings));
      }
    } catch {
      // In-memory fallback
    }
  }

  private notify() {
    this.listeners.forEach((l) => l({ ...this.settings }));
  }

  public subscribe(listener: (settings: PlatformPricingSettings) => void): () => void {
    this.listeners.push(listener);
    listener({ ...this.settings });
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  public getSettings(): PlatformPricingSettings {
    return { ...this.settings };
  }

  public async updateSettings(
    newSettings: Partial<PlatformPricingSettings>,
    updatedBy: string = 'Super Administrator'
  ): Promise<PlatformPricingSettings> {
    const updated: PlatformPricingSettings = {
      ...this.settings,
      ...newSettings,
      updatedAt: new Date().toISOString(),
      updatedBy
    };

    this.settings = updated;
    this.saveToCache();
    this.notify();

    if (typeof window !== 'undefined') {
      try {
        const settingsDocRef = doc(db, 'systemSettings', 'pricing');
        await setDoc(settingsDocRef, updated, { merge: true });
      } catch (err) {
        console.warn('Failed to persist settings update to Firestore:', err);
      }
    }

    return { ...this.settings };
  }

  public async resetToDefaults(updatedBy: string = 'Super Administrator'): Promise<PlatformPricingSettings> {
    return this.updateSettings(DEFAULT_PLATFORM_PRICING, updatedBy);
  }
}

export const systemSettingsService = new SystemSettingsService();

