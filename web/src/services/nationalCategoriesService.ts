/**
 * SMART KAAM 2.0 - National Categories & Work Specialities Service
 * Rural Labour Bazar LLP
 * Manages the 16 Master National Categories and all subtasks with full Firestore sync.
 */

import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot
} from 'firebase/firestore';
import { db, auth } from './firebase';
import { NationalCategory, NationalSubTask } from '../../../shared/types/nationalCategories';
import { MASTER_NATIONAL_CATEGORIES } from '../../../shared/constants/nationalCategories';

const NATIONAL_CATEGORIES_LOCAL_KEY = 'smart_kaam_national_categories_v2';

class NationalCategoriesService {
  private categories: NationalCategory[] = [];
  private listeners: ((categories: NationalCategory[]) => void)[] = [];
  private isFirestoreSynced: boolean = false;
  private unsubscribe: (() => void) | null = null;

  constructor() {
    this.initCategories();
  }

  private initCategories() {
    // 1. Initial quick load from local cache or seed constant
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const stored = localStorage.getItem(NATIONAL_CATEGORIES_LOCAL_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length >= 10) {
            this.categories = parsed;
          } else {
            this.categories = [...MASTER_NATIONAL_CATEGORIES];
          }
        } else {
          this.categories = [...MASTER_NATIONAL_CATEGORIES];
        }
      } else {
        this.categories = [...MASTER_NATIONAL_CATEGORIES];
      }
    } catch {
      this.categories = [...MASTER_NATIONAL_CATEGORIES];
    }
    this.notify();

    // 2. Real-time Firebase Firestore Sync for national_categories (Browser only)
    if (typeof window !== 'undefined') {
      try {
        const catCol = collection(db, 'national_categories');
        this.unsubscribe = onSnapshot(catCol, async (snapshot) => {
          if (!snapshot.empty) {
            const list: NationalCategory[] = [];
            snapshot.forEach((snap) => {
              list.push(snap.data() as NationalCategory);
            });
            list.sort((a, b) => (a.orderIndex || 99) - (b.orderIndex || 99));
            this.categories = list;
            this.isFirestoreSynced = true;
            this.saveToCache();
            this.notify();
          } else if (!this.isFirestoreSynced && auth.currentUser) {
            // Seed all 16 categories into Firestore only if authenticated
            try {
              for (const cat of MASTER_NATIONAL_CATEGORIES) {
                await setDoc(doc(db, 'national_categories', cat.id), cat, { merge: true });
              }
              this.isFirestoreSynced = true;
            } catch (seedErr) {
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
        localStorage.setItem(NATIONAL_CATEGORIES_LOCAL_KEY, JSON.stringify(this.categories));
      }
    } catch {
      // In-memory fallback
    }
  }

  private notify() {
    this.listeners.forEach((l) => l([...this.categories]));
  }

  public subscribe(listener: (categories: NationalCategory[]) => void): () => void {
    this.listeners.push(listener);
    listener([...this.categories]);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  public getAllCategories(activeOnly: boolean = false): NationalCategory[] {
    if (activeOnly) {
      return this.categories.filter((c) => c.isActive !== false);
    }
    return [...this.categories];
  }

  public getCategoryById(id: string): NationalCategory | undefined {
    return this.categories.find((c) => c.id.toLowerCase() === id.toLowerCase());
  }

  public searchSubTasks(query: string, lang: 'hi' | 'en' = 'hi'): { category: NationalCategory; task: NationalSubTask }[] {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    
    const results: { category: NationalCategory; task: NationalSubTask }[] = [];
    for (const cat of this.categories) {
      for (const task of cat.subTasks) {
        const text = lang === 'hi' ? `${task.nameHi} ${cat.nameHi}` : `${task.nameEn} ${cat.nameEn}`;
        if (text.toLowerCase().includes(q)) {
          results.push({ category: cat, task });
        }
      }
    }
    return results;
  }

  // Admin Actions
  public async addCategory(categoryData: Omit<NationalCategory, 'orderIndex'>): Promise<NationalCategory> {
    const newCat: NationalCategory = {
      ...categoryData,
      orderIndex: this.categories.length + 1,
      isActive: true,
      subTasks: categoryData.subTasks || []
    };

    this.categories.push(newCat);
    this.saveToCache();
    this.notify();

    if (typeof window !== 'undefined') {
      try {
        await setDoc(doc(db, 'national_categories', newCat.id), newCat);
      } catch (err) {
        console.warn('Failed to save category to Firestore:', err);
      }
    }

    return newCat;
  }

  public async updateCategory(id: string, updates: Partial<NationalCategory>): Promise<NationalCategory | null> {
    const idx = this.categories.findIndex((c) => c.id === id);
    if (idx === -1) return null;

    this.categories[idx] = { ...this.categories[idx], ...updates };
    this.saveToCache();
    this.notify();

    if (typeof window !== 'undefined') {
      try {
        await setDoc(doc(db, 'national_categories', id), updates, { merge: true });
      } catch (err) {
        console.warn('Failed to update category in Firestore:', err);
      }
    }

    return this.categories[idx];
  }

  public async deleteCategory(id: string): Promise<boolean> {
    this.categories = this.categories.filter((c) => c.id !== id);
    this.saveToCache();
    this.notify();

    if (typeof window !== 'undefined') {
      try {
        await deleteDoc(doc(db, 'national_categories', id));
      } catch (err) {
        console.warn('Failed to delete category from Firestore:', err);
      }
    }
    return true;
  }

  public async addSubTask(categoryId: string, task: NationalSubTask): Promise<boolean> {
    const cat = this.categories.find((c) => c.id === categoryId);
    if (!cat) return false;

    cat.subTasks.push(task);
    this.saveToCache();
    this.notify();

    if (typeof window !== 'undefined') {
      try {
        await setDoc(doc(db, 'national_categories', categoryId), { subTasks: cat.subTasks }, { merge: true });
      } catch (err) {
        console.warn('Failed to add subtask in Firestore:', err);
      }
    }
    return true;
  }

  public async removeSubTask(categoryId: string, taskId: string): Promise<boolean> {
    const cat = this.categories.find((c) => c.id === categoryId);
    if (!cat) return false;

    cat.subTasks = cat.subTasks.filter((t) => t.id !== taskId);
    this.saveToCache();
    this.notify();

    if (typeof window !== 'undefined') {
      try {
        await setDoc(doc(db, 'national_categories', categoryId), { subTasks: cat.subTasks }, { merge: true });
      } catch (err) {
        console.warn('Failed to remove subtask in Firestore:', err);
      }
    }
    return true;
  }
}

export const nationalCategoriesService = new NationalCategoriesService();

