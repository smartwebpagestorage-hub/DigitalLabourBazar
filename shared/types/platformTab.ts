/**
 * Dynamic Platform Tab & Navigation Configuration
 * Stored in Firestore collection: 'platform_tabs'
 */

export type TabGroup = 'MARKET' | 'MANAGE';

export interface PlatformTab {
  id: string; // Unique slug identifier
  labelEn: string;
  labelHi: string;
  group: TabGroup;
  icon: string; // Lucide icon identifier name
  viewKey: string; // Target view identifier
  orderIndex: number;
  isActive: boolean;
  isDefault?: boolean; // Default core system tabs
  requiresAdmin?: boolean; // Only visible and accessible to authorized admins
  descriptionEn?: string;
  descriptionHi?: string;
  badge?: string;
  createdAt?: string;
  updatedAt?: string;
}

export const DEFAULT_PLATFORM_TABS: PlatformTab[] = [
  // MARKET TABS
  {
    id: 'home',
    labelEn: 'Home',
    labelHi: 'होम',
    group: 'MARKET',
    icon: 'Home',
    viewKey: 'home',
    orderIndex: 1,
    isActive: true,
    isDefault: true
  },
  {
    id: 'workers',
    labelEn: 'Workers',
    labelHi: 'कारीगर खोजें',
    group: 'MARKET',
    icon: 'Users',
    viewKey: 'search',
    orderIndex: 2,
    isActive: true,
    isDefault: true
  },
  {
    id: 'jobs',
    labelEn: 'Jobs & Tenders',
    labelHi: 'काम व टेंडर',
    group: 'MARKET',
    icon: 'Briefcase',
    viewKey: 'jobs',
    orderIndex: 3,
    isActive: true,
    isDefault: true
  },
  {
    id: 'house_boq',
    labelEn: 'House BOQ',
    labelHi: 'मकान बीओक्यू',
    group: 'MARKET',
    icon: 'FileSpreadsheet',
    viewKey: 'boq',
    orderIndex: 4,
    isActive: true,
    isDefault: true
  },
  {
    id: 'material_market',
    labelEn: 'Material Market',
    labelHi: 'सामग्री बाजार',
    group: 'MARKET',
    icon: 'ShoppingBag',
    viewKey: 'materials',
    orderIndex: 5,
    isActive: true,
    isDefault: true
  },
  {
    id: 'cost_calculator',
    labelEn: 'Cost Calculator',
    labelHi: 'लागत कैलकुलेटर',
    group: 'MARKET',
    icon: 'Calculator',
    viewKey: 'calculator',
    orderIndex: 6,
    isActive: true,
    isDefault: true
  },
  {
    id: 'quotations',
    labelEn: 'Quotations',
    labelHi: 'कोटेशन तुलना',
    group: 'MARKET',
    icon: 'Scale',
    viewKey: 'quotes',
    orderIndex: 7,
    isActive: true,
    isDefault: true
  },
  {
    id: 'skills_rates',
    labelEn: 'Skills & Rates',
    labelHi: 'पेशा व दरें',
    group: 'MARKET',
    icon: 'Wrench',
    viewKey: 'roles',
    orderIndex: 8,
    isActive: true,
    isDefault: true
  },

  // MANAGE TABS
  {
    id: 'dashboard',
    labelEn: 'Dashboard',
    labelHi: 'डैशबोर्ड',
    group: 'MANAGE',
    icon: 'Layers',
    viewKey: 'dashboard',
    orderIndex: 9,
    isActive: true,
    isDefault: true
  },
  {
    id: 'live_chat',
    labelEn: 'Live Chat',
    labelHi: 'लाइव चैट',
    group: 'MANAGE',
    icon: 'MessageSquare',
    viewKey: 'chat',
    orderIndex: 10,
    isActive: true,
    isDefault: true
  },
  {
    id: 'work_agreements',
    labelEn: 'Work Agreements',
    labelHi: 'कार्य अनुबंध',
    group: 'MANAGE',
    icon: 'FileCheck2',
    viewKey: 'agreements',
    orderIndex: 11,
    isActive: true,
    isDefault: true
  },
  {
    id: 'site_tracker',
    labelEn: 'Site Tracker',
    labelHi: 'साइट ट्रैकर',
    group: 'MANAGE',
    icon: 'Activity',
    viewKey: 'projects',
    orderIndex: 12,
    isActive: true,
    isDefault: true
  },
  {
    id: 'daily_haziri',
    labelEn: 'Daily Haziri',
    labelHi: 'दैनिक हाजिरी',
    group: 'MANAGE',
    icon: 'Calendar',
    viewKey: 'attendance',
    orderIndex: 13,
    isActive: true,
    isDefault: true
  },
  {
    id: 'payment_ledger',
    labelEn: 'Payment Ledger',
    labelHi: 'भुगतान बही',
    group: 'MANAGE',
    icon: 'CreditCard',
    viewKey: 'ledger',
    orderIndex: 14,
    isActive: true,
    isDefault: true
  },
  {
    id: 'plans_pricing',
    labelEn: 'Plans & Pricing',
    labelHi: 'योजनाएं व दरें',
    group: 'MANAGE',
    icon: 'Sparkles',
    viewKey: 'plans',
    orderIndex: 15,
    isActive: true,
    isDefault: true
  },
  {
    id: 'owner_finances',
    labelEn: 'Owner Finances',
    labelHi: 'वित्तीय बहीखाता',
    group: 'MANAGE',
    icon: 'DollarSign',
    viewKey: 'finances',
    orderIndex: 16,
    isActive: true,
    isDefault: true,
    requiresAdmin: true
  },
  {
    id: 'super_admin',
    labelEn: 'Super Admin',
    labelHi: 'सुपर एडमिन',
    group: 'MANAGE',
    icon: 'ShieldCheck',
    viewKey: 'admin',
    orderIndex: 17,
    isActive: true,
    isDefault: true,
    requiresAdmin: true
  }
];

