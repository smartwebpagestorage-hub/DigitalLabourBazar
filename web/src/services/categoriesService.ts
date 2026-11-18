import { 
  collection, 
  doc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot 
} from 'firebase/firestore';
import { db, auth } from './firebase';
import { DynamicCategory, DynamicSkill, RateUnitCode } from '../../../shared/types/skills';
import { INITIAL_DYNAMIC_CATEGORIES } from '../../../shared/constants/categories';

const CATEGORIES_STORAGE_KEY = 'smart_kaam_dynamic_categories';

class DynamicCategoryService {
  private categories: DynamicCategory[] = [];
  private listeners: ((categories: DynamicCategory[]) => void)[] = [];
  private isFirestoreSynced: boolean = false;
  private unsubscribeFirestore: (() => void) | null = null;

  constructor() {
    this.initCategories();
  }

  private initCategories() {
    // 1. Initial quick load from local cache or master 22 categories
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const stored = localStorage.getItem(CATEGORIES_STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length >= 8) {
            this.categories = parsed;
          } else {
            this.categories = [...INITIAL_DYNAMIC_CATEGORIES];
          }
        } else {
          this.categories = [...INITIAL_DYNAMIC_CATEGORIES];
        }
      } else {
        this.categories = [...INITIAL_DYNAMIC_CATEGORIES];
      }
    } catch {
      this.categories = [...INITIAL_DYNAMIC_CATEGORIES];
    }
    this.notifyListeners();

    // 2. Real-time Firebase Firestore Sync for all 22 categories (Browser only)
    if (typeof window !== 'undefined') {
      try {
        const categoriesCol = collection(db, 'categories');
        this.unsubscribeFirestore = onSnapshot(categoriesCol, async (snapshot) => {
          if (!snapshot.empty) {
            const firestoreCategories: DynamicCategory[] = [];
            snapshot.forEach((docSnap) => {
              firestoreCategories.push(docSnap.data() as DynamicCategory);
            });
            // Merge with initial master categories so standard categories never vanish
            const baseMap = new Map<string, DynamicCategory>();
            INITIAL_DYNAMIC_CATEGORIES.forEach((cat) => baseMap.set(cat.id, { ...cat }));
            firestoreCategories.forEach((cat) => baseMap.set(cat.id, { ...cat }));
            const merged = Array.from(baseMap.values());
            merged.sort((a, b) => (a.displayOrder || 99) - (b.displayOrder || 99));
            this.categories = merged;
            this.isFirestoreSynced = true;
            this.saveToLocalCache();
            this.notifyListeners();
          } else if (!this.isFirestoreSynced && auth.currentUser) {
            // Firestore collection is currently empty: Seed only if user is authenticated
            try {
              for (const cat of INITIAL_DYNAMIC_CATEGORIES) {
                await setDoc(doc(db, 'categories', cat.id), cat, { merge: true });
              }
              this.isFirestoreSynced = true;
            } catch (seedErr) {
              // Fallback gracefully to default memory categories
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

  private saveToLocalCache() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(this.categories));
      }
    } catch {
      // In-memory fallback
    }
  }

  private notifyListeners() {
    this.listeners.forEach((listener) => listener([...this.categories]));
  }

  public subscribe(listener: (categories: DynamicCategory[]) => void): () => void {
    this.listeners.push(listener);
    listener([...this.categories]);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  public getAllCategories(): DynamicCategory[] {
    return [...this.categories];
  }

  public getCategories(): DynamicCategory[] {
    return this.getAllCategories();
  }

  public getActiveCategories(): DynamicCategory[] {
    return this.categories
      .filter((c) => c.isActive)
      .map((cat) => ({
        ...cat,
        skills: cat.skills.filter((s) => s.isActive)
      }));
  }

  public getCategoryById(id: string): DynamicCategory | undefined {
    return this.categories.find((c) => c.id === id);
  }

  public getAllActiveSkills(): DynamicSkill[] {
    const list: DynamicSkill[] = [];
    this.categories.forEach((cat) => {
      if (cat.isActive) {
        cat.skills.forEach((skill) => {
          if (skill.isActive) list.push(skill);
        });
      }
    });
    return list;
  }

  /**
   * Super Admin: Add a brand new category (saves to Firestore in background)
   */
  public addCategory(data: {
    id: string;
    nameEn: string;
    nameHi: string;
    descriptionEn: string;
    descriptionHi: string;
    icon: string;
    imageUrl?: string;
    colorScheme?: string;
    dailyBaseRate?: number;
    hourlyRate?: number;
    displayOrder?: number;
  }): DynamicCategory {
    const cleanId = data.id.toLowerCase().trim().replace(/[^a-z0-9_]/g, '_');
    const newCat: DynamicCategory = {
      id: cleanId,
      nameEn: data.nameEn.trim(),
      nameHi: data.nameHi.trim(),
      descriptionEn: data.descriptionEn.trim(),
      descriptionHi: data.descriptionHi.trim(),
      icon: data.icon || '🌾',
      imageUrl: data.imageUrl,
      colorScheme: data.colorScheme || 'bg-blue-600',
      dailyBaseRate: data.dailyBaseRate || 800,
      hourlyRate: data.hourlyRate || 100,
      displayOrder: data.displayOrder || this.categories.length + 1,
      isActive: true,
      skills: []
    };

    // Update in-memory & local cache
    const existingIndex = this.categories.findIndex((c) => c.id === cleanId);
    if (existingIndex >= 0) {
      this.categories[existingIndex] = newCat;
    } else {
      this.categories.push(newCat);
    }
    this.saveToLocalCache();
    this.notifyListeners();

    // Write directly to Cloud Firestore collection "categories" in background
    if (typeof window !== 'undefined') {
      setDoc(doc(db, 'categories', cleanId), newCat).catch((err) => {
        console.warn('Could not write new category to Firestore:', err.message);
      });
      // Also sync to national_categories collection
      setDoc(doc(db, 'national_categories', cleanId), {
        id: cleanId,
        code: cleanId.toUpperCase(),
        nameHi: newCat.nameHi,
        nameEn: newCat.nameEn,
        descriptionHi: newCat.descriptionHi,
        descriptionEn: newCat.descriptionEn,
        icon: newCat.icon,
        imageUrl: newCat.imageUrl,
        colorScheme: newCat.colorScheme,
        dailyBaseRate: newCat.dailyBaseRate,
        hourlyRate: newCat.hourlyRate,
        isActive: true,
        orderIndex: newCat.displayOrder,
        subTasks: []
      }, { merge: true }).catch(() => {});
    }

    return newCat;
  }

  /**
   * Super Admin: Permanently Delete a Category (deletes from Firestore in background)
   */
  public deleteCategory(categoryId: string): boolean {
    // 1. Remove from in-memory state
    this.categories = this.categories.filter((c) => c.id !== categoryId);
    this.saveToLocalCache();
    this.notifyListeners();

    // 2. Delete from Cloud Firestore in background
    if (typeof window !== 'undefined') {
      deleteDoc(doc(db, 'categories', categoryId)).catch((err) => {
        console.warn('Could not delete category from Firestore:', err.message);
      });
      deleteDoc(doc(db, 'national_categories', categoryId)).catch(() => {});
    }
    return true;
  }

  /**
   * Super Admin: Update an existing category (writes to Firestore with merge: true)
   */
  public updateCategory(
    categoryId: string,
    updates: Partial<Omit<DynamicCategory, 'id' | 'skills'>>
  ): DynamicCategory {
    const category = this.categories.find((c) => c.id === categoryId);
    if (!category) {
      throw new Error(`Category with ID ${categoryId} not found.`);
    }

    if (updates.nameEn !== undefined) category.nameEn = updates.nameEn.trim();
    if (updates.nameHi !== undefined) category.nameHi = updates.nameHi.trim();
    if (updates.descriptionEn !== undefined) category.descriptionEn = updates.descriptionEn.trim();
    if (updates.descriptionHi !== undefined) category.descriptionHi = updates.descriptionHi.trim();
    if (updates.icon !== undefined) category.icon = updates.icon;
    if (updates.imageUrl !== undefined) category.imageUrl = updates.imageUrl;
    if (updates.colorScheme !== undefined) category.colorScheme = updates.colorScheme;
    if (updates.dailyBaseRate !== undefined) category.dailyBaseRate = updates.dailyBaseRate;
    if (updates.hourlyRate !== undefined) category.hourlyRate = updates.hourlyRate;
    if (updates.isActive !== undefined) category.isActive = updates.isActive;
    if (updates.displayOrder !== undefined) category.displayOrder = updates.displayOrder;

    this.saveToLocalCache();
    this.notifyListeners();

    if (typeof window !== 'undefined') {
      setDoc(doc(db, 'categories', categoryId), category, { merge: true }).catch((err) => {
        console.warn('Could not update category in Firestore:', err.message);
      });
      // Also update national_categories
      setDoc(doc(db, 'national_categories', categoryId), {
        nameEn: category.nameEn,
        nameHi: category.nameHi,
        descriptionEn: category.descriptionEn,
        descriptionHi: category.descriptionHi,
        icon: category.icon,
        imageUrl: category.imageUrl,
        colorScheme: category.colorScheme,
        dailyBaseRate: category.dailyBaseRate,
        hourlyRate: category.hourlyRate,
        isActive: category.isActive,
        orderIndex: category.displayOrder
      }, { merge: true }).catch(() => {});
    }

    return category;
  }

  /**
   * Super Admin: Add a new skill to an existing category (saves to Firestore in background)
   */
  public addSkillToCategory(
    categoryId: string,
    skillData: {
      id: string;
      nameEn: string;
      nameHi: string;
      defaultUnit: RateUnitCode;
      allowedUnits: RateUnitCode[];
      suggestedRateMin: number;
      suggestedRateMax: number;
      isPopular?: boolean;
    }
  ): DynamicSkill {
    const category = this.categories.find((c) => c.id === categoryId);
    if (!category) {
      throw new Error(`Category with ID ${categoryId} not found.`);
    }

    const cleanSkillId = skillData.id.toLowerCase().trim().replace(/[^a-z0-9_]/g, '_');
    const newSkill: DynamicSkill = {
      id: cleanSkillId,
      categoryId,
      nameEn: skillData.nameEn.trim(),
      nameHi: skillData.nameHi.trim(),
      defaultUnit: skillData.defaultUnit,
      allowedUnits: skillData.allowedUnits,
      suggestedRateMin: skillData.suggestedRateMin,
      suggestedRateMax: skillData.suggestedRateMax,
      isActive: true,
      isPopular: Boolean(skillData.isPopular)
    };

    category.skills.push(newSkill);
    this.saveToLocalCache();
    this.notifyListeners();

    // Write update to Firestore in background
    if (typeof window !== 'undefined') {
      setDoc(doc(db, 'categories', categoryId), category, { merge: true }).catch((err) => {
        console.warn('Could not add skill to Firestore:', err.message);
      });
    }

    return newSkill;
  }

  /**
   * Super Admin: Delete a skill from an existing category (updates Firestore in background)
   */
  public deleteSkillFromCategory(categoryId: string, skillId: string): boolean {
    const category = this.categories.find((c) => c.id === categoryId);
    if (!category) return false;

    category.skills = category.skills.filter((s) => s.id !== skillId);
    this.saveToLocalCache();
    this.notifyListeners();

    if (typeof window !== 'undefined') {
      setDoc(doc(db, 'categories', categoryId), category, { merge: true }).catch((err) => {
        console.warn('Could not delete skill from Firestore:', err.message);
      });
    }
    return true;
  }

  /**
   * Super Admin: Update an existing skill in a category (writes to Firestore)
   */
  public updateSkill(
    categoryId: string,
    skillId: string,
    updates: Partial<Omit<DynamicSkill, 'id' | 'categoryId'>>
  ): DynamicSkill {
    const category = this.categories.find((c) => c.id === categoryId);
    if (!category) {
      throw new Error(`Category with ID ${categoryId} not found.`);
    }

    const skill = category.skills.find((s) => s.id === skillId);
    if (!skill) {
      throw new Error(`Skill with ID ${skillId} not found in category ${categoryId}.`);
    }

    if (updates.nameEn !== undefined) skill.nameEn = updates.nameEn.trim();
    if (updates.nameHi !== undefined) skill.nameHi = updates.nameHi.trim();
    if (updates.defaultUnit !== undefined) skill.defaultUnit = updates.defaultUnit;
    if (updates.suggestedRateMin !== undefined) skill.suggestedRateMin = Number(updates.suggestedRateMin);
    if (updates.suggestedRateMax !== undefined) skill.suggestedRateMax = Number(updates.suggestedRateMax);
    if (updates.isActive !== undefined) skill.isActive = updates.isActive;

    this.saveToLocalCache();
    this.notifyListeners();

    if (typeof window !== 'undefined') {
      setDoc(doc(db, 'categories', categoryId), category, { merge: true }).catch((err) => {
        console.warn('Could not update skill in Firestore:', err.message);
      });
    }

    return skill;
  }

  /**
   * Toggle category active state
   */
  public toggleCategoryActive(categoryId: string, isActive: boolean) {
    const cat = this.categories.find((c) => c.id === categoryId);
    if (cat) {
      cat.isActive = isActive;
      this.saveToLocalCache();
      this.notifyListeners();

      if (typeof window !== 'undefined') {
        updateDoc(doc(db, 'categories', categoryId), { isActive }).catch((err) => {
          console.warn('Could not update category active state in Firestore:', err.message);
        });
      }
    }
  }

  /**
   * Toggle skill active state
   */
  public toggleSkillActive(categoryId: string, skillId: string, isActive: boolean) {
    const cat = this.categories.find((c) => c.id === categoryId);
    if (cat) {
      const skill = cat.skills.find((s) => s.id === skillId);
      if (skill) {
        skill.isActive = isActive;
        this.saveToLocalCache();
        this.notifyListeners();

        if (typeof window !== 'undefined') {
          setDoc(doc(db, 'categories', categoryId), cat, { merge: true }).catch((err) => {
            console.warn('Could not update skill active state in Firestore:', err.message);
          });
        }
      }
    }
  }

  /**
   * Update suggested benchmark rate range for a skill
   */
  public updateSkillRates(
    categoryId: string,
    skillId: string,
    minRate: number,
    maxRate: number
  ) {
    const cat = this.categories.find((c) => c.id === categoryId);
    if (cat) {
      const skill = cat.skills.find((s) => s.id === skillId);
      if (skill) {
        skill.suggestedRateMin = minRate;
        skill.suggestedRateMax = maxRate;
        this.saveToLocalCache();
        this.notifyListeners();

        if (typeof window !== 'undefined') {
          setDoc(doc(db, 'categories', categoryId), cat, { merge: true }).catch((err) => {
            console.warn('Could not update skill rates in Firestore:', err.message);
          });
        }
      }
    }
  }

  /**
   * Reset back to initial default categories
   */
  public resetToDefaults() {
    this.categories = [...INITIAL_DYNAMIC_CATEGORIES];
    this.saveToLocalCache();
    this.notifyListeners();

    if (typeof window !== 'undefined') {
      for (const cat of INITIAL_DYNAMIC_CATEGORIES) {
        setDoc(doc(db, 'categories', cat.id), cat, { merge: true }).catch(() => {});
      }
    }
  }
}

export const categoriesService = new DynamicCategoryService();
