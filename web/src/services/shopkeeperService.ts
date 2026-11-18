/**
 * SMART KAAM 2.0 - LB Shopkeeper Service
 * Rural Labour Bazar LLP
 * Inventory management (up to 500 items), Daily Sales Register, Referral & Login Commission Ledger
 */

import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  query,
  where
} from 'firebase/firestore';
import { db } from './firebase';
import {
  ShopkeeperProfile,
  ShopkeeperInventoryItem,
  ShopkeeperDailySalesRecord,
  ShopkeeperLoginCommissionRecord
} from '../../../shared/types/shopkeeper';
import { systemSettingsService } from './systemSettingsService';

const SHOPKEEPER_INVENTORY_KEY = 'smart_kaam_shopkeeper_inventory';
const SHOPKEEPER_SALES_KEY = 'smart_kaam_shopkeeper_sales';

class ShopkeeperService {
  private inventory: ShopkeeperInventoryItem[] = [];
  private salesRecords: ShopkeeperDailySalesRecord[] = [];
  private commissionRecords: ShopkeeperLoginCommissionRecord[] = [];
  private listeners: (() => void)[] = [];
  private activeShopkeeperId: string = 'DEMO_SHOPKEEPER';

  constructor() {
    this.loadFromCache();
  }

  private loadFromCache() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const inv = localStorage.getItem(SHOPKEEPER_INVENTORY_KEY);
        if (inv) this.inventory = JSON.parse(inv);
        const sls = localStorage.getItem(SHOPKEEPER_SALES_KEY);
        if (sls) this.salesRecords = JSON.parse(sls);
      }
    } catch {
      // In-memory fallback
    }
  }

  private saveToCache() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(SHOPKEEPER_INVENTORY_KEY, JSON.stringify(this.inventory));
        localStorage.setItem(SHOPKEEPER_SALES_KEY, JSON.stringify(this.salesRecords));
      }
    } catch {
      // In-memory fallback
    }
  }

  private notify() {
    this.listeners.forEach((l) => l());
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  public setActiveShopkeeper(shopkeeperId: string) {
    this.activeShopkeeperId = shopkeeperId;
    this.bindFirestoreSync(shopkeeperId);
  }

  private bindFirestoreSync(shopkeeperId: string) {
    if (typeof window === 'undefined') return;
    try {
      const invCol = collection(db, 'shopkeepers', shopkeeperId, 'inventory');
      onSnapshot(invCol, (snapshot) => {
        if (!snapshot.empty) {
          const items: ShopkeeperInventoryItem[] = [];
          snapshot.forEach((snap) => items.push(snap.data() as ShopkeeperInventoryItem));
          this.inventory = items;
          this.saveToCache();
          this.notify();
        }
      }, () => {});

      const commCol = collection(db, 'shopkeepers', shopkeeperId, 'commissions');
      onSnapshot(commCol, (snapshot) => {
        if (!snapshot.empty) {
          const list: ShopkeeperLoginCommissionRecord[] = [];
          snapshot.forEach((snap) => list.push(snap.data() as ShopkeeperLoginCommissionRecord));
          this.commissionRecords = list;
          this.notify();
        }
      }, () => {});
    } catch (err) {
      console.warn('Shopkeeper Firestore sync warning:', err);
    }
  }

  // Inventory Management (Max 500 items)
  public getInventory(shopkeeperId?: string): ShopkeeperInventoryItem[] {
    const sId = shopkeeperId || this.activeShopkeeperId;
    return this.inventory.filter((item) => !item.shopkeeperId || item.shopkeeperId === sId);
  }

  public async addInventoryItem(
    itemData: Omit<ShopkeeperInventoryItem, 'id' | 'createdAt' | 'updatedAt' | 'balance'>
  ): Promise<ShopkeeperInventoryItem> {
    const currentItems = this.getInventory(itemData.shopkeeperId);
    if (currentItems.length >= 500) {
      throw new Error('Maximum inventory limit of 500 items reached. Cannot add more items.');
    }

    const id = 'SKU_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6);
    const balance = Math.max(0, itemData.inStock - (itemData.salesToday || 0));
    const now = new Date().toISOString();

    const newItem: ShopkeeperInventoryItem = {
      ...itemData,
      id,
      balance,
      createdAt: now,
      updatedAt: now
    };

    this.inventory.unshift(newItem);
    this.saveToCache();
    this.notify();

    if (typeof window !== 'undefined') {
      try {
        await setDoc(doc(db, 'shopkeepers', newItem.shopkeeperId, 'inventory', id), newItem);
      } catch (err) {
        console.warn('Failed to save inventory item to Firestore:', err);
      }
    }

    return newItem;
  }

  public async updateInventoryItem(
    itemId: string,
    updates: Partial<ShopkeeperInventoryItem>
  ): Promise<ShopkeeperInventoryItem | null> {
    const idx = this.inventory.findIndex((i) => i.id === itemId);
    if (idx === -1) return null;

    const current = this.inventory[idx];
    const inStock = updates.inStock !== undefined ? updates.inStock : current.inStock;
    const salesToday = updates.salesToday !== undefined ? updates.salesToday : current.salesToday;
    const balance = Math.max(0, inStock - salesToday);

    const updated: ShopkeeperInventoryItem = {
      ...current,
      ...updates,
      balance,
      updatedAt: new Date().toISOString()
    };

    this.inventory[idx] = updated;
    this.saveToCache();
    this.notify();

    if (typeof window !== 'undefined') {
      try {
        await setDoc(doc(db, 'shopkeepers', updated.shopkeeperId, 'inventory', itemId), updated, { merge: true });
      } catch (err) {
        console.warn('Failed to update inventory in Firestore:', err);
      }
    }

    return updated;
  }

  public async deleteInventoryItem(shopkeeperId: string, itemId: string): Promise<boolean> {
    this.inventory = this.inventory.filter((i) => i.id !== itemId);
    this.saveToCache();
    this.notify();

    if (typeof window !== 'undefined') {
      try {
        await deleteDoc(doc(db, 'shopkeepers', shopkeeperId, 'inventory', itemId));
      } catch (err) {
        console.warn('Failed to delete inventory item in Firestore:', err);
      }
    }
    return true;
  }

  // Daily Sales Recording
  public async recordSale(
    shopkeeperId: string,
    itemId: string,
    quantitySold: number,
    unitPrice: number,
    customerName?: string,
    notes?: string
  ): Promise<ShopkeeperDailySalesRecord> {
    const item = this.inventory.find((i) => i.id === itemId);
    const itemName = item ? item.itemName : 'General Item';

    const id = 'SALE_' + Date.now();
    const today = new Date().toISOString().split('T')[0];
    const totalSaleAmount = quantitySold * unitPrice;

    const record: ShopkeeperDailySalesRecord = {
      id,
      shopkeeperId,
      date: today,
      itemId,
      itemName,
      quantitySold,
      unitPrice,
      totalSaleAmount,
      customerName,
      notes,
      createdAt: new Date().toISOString()
    };

    this.salesRecords.unshift(record);

    // Update item sales today & balance
    if (item) {
      await this.updateInventoryItem(itemId, {
        salesToday: (item.salesToday || 0) + quantitySold,
        inStock: Math.max(0, item.inStock - quantitySold)
      });
    }

    this.saveToCache();
    this.notify();

    if (typeof window !== 'undefined') {
      try {
        await setDoc(doc(db, 'shopkeepers', shopkeeperId, 'sales', id), record);
      } catch (err) {
        console.warn('Failed to record sale in Firestore:', err);
      }
    }

    return record;
  }

  public getSalesRecords(shopkeeperId?: string): ShopkeeperDailySalesRecord[] {
    const sId = shopkeeperId || this.activeShopkeeperId;
    return this.salesRecords.filter((s) => !s.shopkeeperId || s.shopkeeperId === sId);
  }

  // Login Commission Record (Rs 2 per login worker referred by this shopkeeper)
  public async logWorkerLoginCommission(
    shopkeeperId: string,
    workerId: string,
    workerName: string,
    workerMobile: string
  ): Promise<ShopkeeperLoginCommissionRecord> {
    const settings = systemSettingsService.getSettings();
    const commissionAmount = settings.shopkeeper.loginCommissionPayable || 2.0;

    const id = 'COMM_' + Date.now();
    const today = new Date().toISOString().split('T')[0];

    const record: ShopkeeperLoginCommissionRecord = {
      id,
      shopkeeperId,
      workerId,
      workerName,
      workerMobile,
      loginDate: today,
      commissionAmount,
      status: 'CREDITED',
      createdAt: new Date().toISOString()
    };

    this.commissionRecords.unshift(record);
    this.notify();

    if (typeof window !== 'undefined') {
      try {
        await setDoc(doc(db, 'shopkeepers', shopkeeperId, 'commissions', id), record);
      } catch (err) {
        console.warn('Failed to save login commission to Firestore:', err);
      }
    }

    return record;
  }

  public getCommissions(shopkeeperId?: string): ShopkeeperLoginCommissionRecord[] {
    const sId = shopkeeperId || this.activeShopkeeperId;
    return this.commissionRecords.filter((c) => !c.shopkeeperId || c.shopkeeperId === sId);
  }
}

export const shopkeeperService = new ShopkeeperService();

