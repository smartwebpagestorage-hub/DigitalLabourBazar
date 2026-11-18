/**
 * SMART KAAM 2.0 - LB Shopkeeper Module Types
 * Rural Labour Bazar LLP
 */

export interface ShopkeeperInventoryItem {
  id: string;
  shopkeeperId: string;
  itemName: string;
  itemPhotoUrl?: string;
  inStock: number;
  salesToday: number;
  balance: number;
  unitPrice?: number;
  unit?: string; // pcs, kg, litre, meter, packets
  remarks?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ShopkeeperDailySalesRecord {
  id: string;
  shopkeeperId: string;
  date: string; // YYYY-MM-DD
  itemId: string;
  itemName: string;
  quantitySold: number;
  unitPrice: number;
  totalSaleAmount: number;
  customerName?: string;
  notes?: string;
  createdAt: string;
}

export interface ShopkeeperLoginCommissionRecord {
  id: string;
  shopkeeperId: string;
  workerId: string;
  workerName: string;
  workerMobile: string;
  loginDate: string;
  commissionAmount: number; // Configurable (default Rs 2)
  status: 'CREDITED' | 'PAID';
  createdAt: string;
}

export interface ShopkeeperProfile {
  id: string;
  userId: string;
  shopName: string;
  shopkeeperName: string;
  mobileNumber: string;
  shopPhotoUrl?: string;
  gpsLocation: {
    latitude: number;
    longitude: number;
    address: string;
  };
  shopVariety: string;
  briefSalesItems: string; // max 100 chars
  referralCode: string; // Unique referral code to register workers / group leaders
  registrationDate: string;
  registrationExpiryDate: string; // 1 year validity
  registrationFeePaid: number; // e.g. Rs 20
  totalWorkersRegistered: number;
  totalLoginCommissionsEarned: number;
  activeInventoryCount: number;
}

