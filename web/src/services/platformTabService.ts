import { 
  collection, 
  doc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot, 
  writeBatch 
} from 'firebase/firestore';
import { db, auth } from './firebase';
import { PlatformTab, DEFAULT_PLATFORM_TABS } from '../../../shared/types/platformTab';

const COLLECTION_NAME = 'platform_tabs';
const LOCAL_STORAGE_KEY = 'labour_bazar_platform_tabs';

class PlatformTabService {
  private tabs: PlatformTab[] = [];
  private listeners: ((tabs: PlatformTab[]) => void)[] = [];
  private unsubscribeFirestore: (() => void) | null = null;
  private isInitialized = false;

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
    // 1. Load initial cache from localStorage or default constants
    let cached: string | null = null;
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        cached = localStorage.getItem(LOCAL_STORAGE_KEY);
      } catch (e) {}
    }

    if (cached) {
      try {
        this.tabs = JSON.parse(cached);
      } catch (e) {
        this.tabs = [...DEFAULT_PLATFORM_TABS];
      }
    } else {
      this.tabs = [...DEFAULT_PLATFORM_TABS];
    }

    // 2. Start real-time Firestore listener
    this.startFirestoreSync();
  }

  private startFirestoreSync() {
    try {
      const tabsRef = collection(db, COLLECTION_NAME);

      this.unsubscribeFirestore = onSnapshot(
        tabsRef,
        (snapshot) => {
          if (!snapshot.empty) {
            const remoteTabs: PlatformTab[] = [];
            snapshot.forEach((docSnap) => {
              remoteTabs.push(docSnap.data() as PlatformTab);
            });

            // Sort by orderIndex
            remoteTabs.sort((a, b) => a.orderIndex - b.orderIndex);
            this.tabs = remoteTabs;
            this.safeSetLocal(LOCAL_STORAGE_KEY, JSON.stringify(this.tabs));
            this.notifyListeners();
          } else if (auth.currentUser && (auth.currentUser.email === 'superadmin@labourbazar.in' || (auth.currentUser as any).userType === 'ADMIN')) {
            // First run: seed Firestore with default tabs only if authenticated admin
            this.seedDefaultTabs().catch(() => {});
          }
          this.isInitialized = true;
        },
        () => {
          // Fallback gracefully without loud console spam
          this.isInitialized = true;
        }
      );
    } catch (err) {
      this.isInitialized = true;
    }
  }

  /**
   * Seed Firestore collection with the master tabs (Admin only)
   */
  public async seedDefaultTabs(): Promise<void> {
    try {
      const batch = writeBatch(db);
      DEFAULT_PLATFORM_TABS.forEach((tab) => {
        const docRef = doc(db, COLLECTION_NAME, tab.id);
        batch.set(docRef, {
          ...tab,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
      });
      await batch.commit();
      console.log('[PlatformTabService] Successfully seeded default platform tabs to Firestore');
    } catch {
      // Graceful fallback to local cache without console error spam
    }
  }

  /**
   * Get all tabs sorted by order
   */
  public getTabs(): PlatformTab[] {
    return [...this.tabs].sort((a, b) => a.orderIndex - b.orderIndex);
  }

  /**
   * Get active tabs for user-facing navigation
   */
  public getActiveTabs(): PlatformTab[] {
    return this.getTabs().filter((t) => t.isActive);
  }

  /**
   * Subscribe to live tab updates
   */
  public subscribe(callback: (tabs: PlatformTab[]) => void): () => void {
    this.listeners.push(callback);
    callback(this.getTabs());

    return () => {
      this.listeners = this.listeners.filter((l) => l !== callback);
    };
  }

  private notifyListeners() {
    const current = this.getTabs();
    this.listeners.forEach((l) => l(current));
  }

  /**
   * Add a new dynamic tab to Firestore
   */
  public async addCustomTab(tab: Omit<PlatformTab, 'createdAt' | 'updatedAt'>): Promise<PlatformTab> {
    const newTab: PlatformTab = {
      ...tab,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Optimistic local update
    this.tabs.push(newTab);
    this.tabs.sort((a, b) => a.orderIndex - b.orderIndex);
    this.safeSetLocal(LOCAL_STORAGE_KEY, JSON.stringify(this.tabs));
    this.notifyListeners();

    try {
      const docRef = doc(db, COLLECTION_NAME, newTab.id);
      await setDoc(docRef, newTab);
    } catch (e) {
      console.error('[PlatformTabService] Error writing custom tab to Firestore:', e);
    }

    return newTab;
  }

  /**
   * Update an existing tab in Firestore
   */
  public async updateTab(tabId: string, updates: Partial<PlatformTab>): Promise<void> {
    const idx = this.tabs.findIndex((t) => t.id === tabId);
    if (idx !== -1) {
      this.tabs[idx] = {
        ...this.tabs[idx],
        ...updates,
        updatedAt: new Date().toISOString()
      };
      this.tabs.sort((a, b) => a.orderIndex - b.orderIndex);
      this.safeSetLocal(LOCAL_STORAGE_KEY, JSON.stringify(this.tabs));
      this.notifyListeners();
    }

    try {
      const docRef = doc(db, COLLECTION_NAME, tabId);
      await updateDoc(docRef, {
        ...updates,
        updatedAt: new Date().toISOString()
      });
    } catch (e) {
      console.error('[PlatformTabService] Error updating tab in Firestore:', e);
    }
  }

  /**
   * Toggle tab active/inactive status (Instant hide/show)
   */
  public async toggleTabActive(tabId: string, isActive: boolean): Promise<void> {
    return this.updateTab(tabId, { isActive });
  }

  /**
   * Delete a custom tab from Firestore
   */
  public async deleteTab(tabId: string): Promise<void> {
    // Prevent deleting core default tabs
    const target = this.tabs.find((t) => t.id === tabId);
    if (target?.isDefault) {
      // Just deactivate instead of hard deleting
      return this.toggleTabActive(tabId, false);
    }

    this.tabs = this.tabs.filter((t) => t.id !== tabId);
    this.safeSetLocal(LOCAL_STORAGE_KEY, JSON.stringify(this.tabs));
    this.notifyListeners();

    try {
      const docRef = doc(db, COLLECTION_NAME, tabId);
      await deleteDoc(docRef);
    } catch (e) {
      console.error('[PlatformTabService] Error deleting tab from Firestore:', e);
    }
  }

  /**
   * Reorder tabs batch update
   */
  public async reorderTabs(tabOrders: { id: string; orderIndex: number }[]): Promise<void> {
    const orderMap = new Map(tabOrders.map((o) => [o.id, o.orderIndex]));
    this.tabs.forEach((t) => {
      if (orderMap.has(t.id)) {
        t.orderIndex = orderMap.get(t.id)!;
      }
    });
    this.tabs.sort((a, b) => a.orderIndex - b.orderIndex);
    this.safeSetLocal(LOCAL_STORAGE_KEY, JSON.stringify(this.tabs));
    this.notifyListeners();

    try {
      const batch = writeBatch(db);
      tabOrders.forEach((item) => {
        const docRef = doc(db, COLLECTION_NAME, item.id);
        batch.update(docRef, { orderIndex: item.orderIndex, updatedAt: new Date().toISOString() });
      });
      await batch.commit();
    } catch (e) {
      console.error('[PlatformTabService] Error reordering tabs in Firestore:', e);
    }
  }
}

export const platformTabService = new PlatformTabService();
