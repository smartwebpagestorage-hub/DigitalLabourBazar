import {
  MonetizationSettings,
  SubscriptionPlan,
  UserSubscription,
  FeaturedListing,
  FinancialRecord,
  OwnerFinancialSummary,
  MonetizationMode,
  BillingCycle,
  RevenueSource,
  ExpenseCategory
} from '../../../shared/types/monetization';
import { collection, doc, setDoc, onSnapshot } from 'firebase/firestore';
import { db, auth } from './firebase';

const SETTINGS_KEY = 'smart_kaam_monetization_settings';
const SUBSCRIPTIONS_KEY = 'smart_kaam_user_subscriptions';
const FEATURED_KEY = 'smart_kaam_featured_listings';
const FINANCIAL_RECORDS_KEY = 'smart_kaam_financial_records';

const DEFAULT_SETTINGS: MonetizationSettings = {
  mode: 'FREE_LAUNCH_MODE', // 100% Free during initial Faridabad launch phase
  freeBidsPerMonth: 50,
  commissionPercentage: 0, // 0% platform commission
  featuredListingRatePerDay: 19, // ₹19/day for top search ranking
  verificationBadgeFee: 299, // ₹299 one-time background physical check
  gstPercentage: 18, // 18% GST (9% CGST + 9% SGST)
  launchCity: 'Faridabad',
  updatedAt: new Date().toISOString()
};

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'plan_free',
    tier: 'FREE',
    name: 'Free Basic (मुफ्त योजना)',
    nameHi: 'मुफ्त बेसिक योजना',
    targetRole: 'WORKER',
    priceMonthly: 0,
    priceYearly: 0,
    bidsPerMonth: 5,
    features: [
      '5 Job bids per month (Unlimited during launch)',
      'Standard profile listing in Faridabad',
      'Direct customer phone call contact',
      'Daily Haziri & Wage Khata tracking'
    ],
    featuresHi: [
      'प्रति माह 5 कार्य बोलियां (लॉन्च के दौरान असीमित)',
      'फरीदाबाद में साधारण प्रोफाइल प्रदर्शन',
      'सीधे ग्राहक फोन कॉल संपर्क',
      'दैनिक हाजिरी व मजदूरी खाता'
    ],
    badge: 'Standard'
  },
  {
    id: 'plan_silver',
    tier: 'SILVER',
    name: 'Silver Pro (कारीगर प्रो)',
    nameHi: 'सिल्वर प्रो योजना',
    targetRole: 'WORKER',
    priceMonthly: 299,
    priceYearly: 2999, // ~16% discount
    bidsPerMonth: 30,
    features: [
      '30 Job applications & bids per month',
      'Verified Blue Tick Badge (सत्यापित कारीगर)',
      'Top priority within 5 KM GPS radius',
      'Instant SMS alerts for new job postings',
      'Zero platform commission (0%)'
    ],
    featuresHi: [
      'प्रति माह 30 कार्य आवेदन व बोलियां',
      'सत्यापित ब्लू टिक बैज (Verified Worker)',
      '5 किमी जीपीएस दायरे में शीर्ष प्राथमिकता',
      'नए काम पोस्ट होते ही त्वरित एसएमएस अलर्ट',
      'शून्य प्लेटफॉर्म कमीशन (0%)'
    ],
    badge: 'Pro Worker'
  },
  {
    id: 'plan_gold',
    tier: 'GOLD',
    name: 'Gold Contractor (ठेकेदार व मिस्त्री दल)',
    nameHi: 'गोल्ड ठेकेदार योजना',
    targetRole: 'CONTRACTOR',
    priceMonthly: 799,
    priceYearly: 7999,
    bidsPerMonth: -1, // Unlimited
    isPopular: true,
    features: [
      'Unlimited Job Bids across all categories',
      'Top 3 search placement in Faridabad & Delhi NCR',
      'Direct WhatsApp customer chat button on profile',
      'Multi-worker crew management (up to 25 workers)',
      'Priority customer dispute resolution'
    ],
    featuresHi: [
      'सभी श्रेणियों में असीमित कार्य बोलियां',
      'फरीदाबाद व दिल्ली एनसीआर में टॉप 3 स्थान',
      'प्रोफाइल पर सीधा व्हाट्सएप चैट बटन',
      '25 मजदूरों तक का टीम व मजदूरी प्रबंधन',
      'प्राथमिकता विवाद समाधान सहायता'
    ],
    badge: 'Featured Pro'
  },
  {
    id: 'plan_platinum',
    tier: 'PLATINUM',
    name: 'Platinum Business (कंपनी व सामग्री आपूर्तिकर्ता)',
    nameHi: 'प्लैटिनम बिजनेस योजना',
    targetRole: 'ALL',
    priceMonthly: 1999,
    priceYearly: 19999,
    bidsPerMonth: -1,
    features: [
      'Pan-India & Delhi NCR wide top search boost',
      'Banner advertisement on Home & Search pages',
      'Full BOQ Construction Estimator branded export',
      'Bulk material supply lead direct forwarding',
      'Dedicated Smart Kaam Business Account Manager'
    ],
    featuresHi: [
      'अखिल भारतीय व दिल्ली एनसीआर शीर्ष रैंकिंग',
      'होम व सर्च पेज पर प्रमुख बैनर विज्ञापन',
      'मकान BOQ एस्टीमेटर ब्रांडेड पीडीएफ एक्सपोर्ट',
      'थोक निर्माण सामग्री लीड्स की सीधी डिलीवरी',
      'समर्पित स्मार्ट काम बिजनेस अकाउंट मैनेजर'
    ],
    badge: 'Enterprise'
  }
];

const INITIAL_FINANCIAL_RECORDS: FinancialRecord[] = [
  {
    id: 'rec_rev_01',
    type: 'REVENUE',
    sourceOrCategory: 'SUBSCRIPTION',
    description: 'Gold Contractor Yearly Plan - R.K. Builders & Civil Contractors',
    amount: 7999,
    gstRate: 18,
    gstAmount: Math.round(7999 * (18 / 118)), // ₹1,220 GST
    netAmount: 7999 - Math.round(7999 * (18 / 118)), // ₹6,779
    date: '2026-03-01',
    paymentRef: 'UPI/606112998412/HDFC',
    createdAt: '2026-03-01T10:30:00Z'
  },
  {
    id: 'rec_rev_02',
    type: 'REVENUE',
    sourceOrCategory: 'FEATURED_LISTING',
    description: 'Featured Top Search Boost (30 Days) - Dinesh Mason, Sector 15 Faridabad',
    amount: 570,
    gstRate: 18,
    gstAmount: Math.round(570 * (18 / 118)),
    netAmount: 570 - Math.round(570 * (18 / 118)),
    date: '2026-03-03',
    paymentRef: 'UPI/606398451290/Paytm',
    createdAt: '2026-03-03T11:15:00Z'
  },
  {
    id: 'rec_rev_03',
    type: 'REVENUE',
    sourceOrCategory: 'ADVERTISEMENT',
    description: 'UltraTech Cement Authorized Dealer Banner Ad (Ballabgarh)',
    amount: 3500,
    gstRate: 18,
    gstAmount: Math.round(3500 * (18 / 118)),
    netAmount: 3500 - Math.round(3500 * (18 / 118)),
    date: '2026-03-05',
    paymentRef: 'NETBANKING/NEFT/HDFC9082',
    createdAt: '2026-03-05T14:00:00Z'
  },
  {
    id: 'rec_exp_01',
    type: 'EXPENSE',
    sourceOrCategory: 'SERVER_INFRA',
    description: 'Google Cloud Platform & Firebase Blaze Plan (Hosting + Firestore)',
    amount: 1450,
    gstRate: 18,
    gstAmount: Math.round(1450 * 0.18),
    netAmount: 1450,
    date: '2026-03-01',
    paymentRef: 'CARD/VISA-CORP-4011',
    createdAt: '2026-03-01T09:00:00Z'
  },
  {
    id: 'rec_exp_02',
    type: 'EXPENSE',
    sourceOrCategory: 'SMS_OTP',
    description: 'MSG91 Indian DLT SMS Gateway (Fast OTP delivery Faridabad users)',
    amount: 680,
    gstRate: 18,
    gstAmount: Math.round(680 * 0.18),
    netAmount: 680,
    date: '2026-03-02',
    paymentRef: 'CARD/VISA-CORP-4011',
    createdAt: '2026-03-02T16:00:00Z'
  },
  {
    id: 'rec_exp_03',
    type: 'EXPENSE',
    sourceOrCategory: 'MARKETING_FARIDABAD',
    description: 'Flyers & QR Code Standees distribution across Faridabad Labour Chowks (NIT 1-5)',
    amount: 2200,
    gstRate: 18,
    gstAmount: 0,
    netAmount: 2200,
    date: '2026-03-04',
    paymentRef: 'CASH-VOUCHER-MKT-01',
    createdAt: '2026-03-04T12:00:00Z'
  }
];

class MonetizationService {
  private settings: MonetizationSettings = { ...DEFAULT_SETTINGS };
  private subscriptions: UserSubscription[] = [];
  private featuredListings: FeaturedListing[] = [];
  private financialRecords: FinancialRecord[] = [];
  private listeners: (() => void)[] = [];

  constructor() {
    this.loadState();
    this.startFirestoreSync();
  }

  private startFirestoreSync() {
    try {
      auth.onAuthStateChanged((user) => {
        if (!user) return;
        const recordsRef = collection(db, 'owner_financial_records');
        onSnapshot(
          recordsRef,
          (snapshot) => {
            if (!snapshot.empty) {
              const list: FinancialRecord[] = [];
              snapshot.forEach((snap) => list.push(snap.data() as FinancialRecord));
              list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
              this.financialRecords = list;
              this.saveState();
            }
          },
          () => {}
        );
      });
    } catch (e) {
      // Graceful fallback
    }
  }

  private loadState() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const storedSettings = localStorage.getItem(SETTINGS_KEY);
        const storedSubs = localStorage.getItem(SUBSCRIPTIONS_KEY);
        const storedFeatured = localStorage.getItem(FEATURED_KEY);
        const storedRecords = localStorage.getItem(FINANCIAL_RECORDS_KEY);

        this.settings = storedSettings ? JSON.parse(storedSettings) : { ...DEFAULT_SETTINGS };
        this.subscriptions = storedSubs ? JSON.parse(storedSubs) : [];
        this.featuredListings = storedFeatured ? JSON.parse(storedFeatured) : [];
        this.financialRecords = storedRecords ? JSON.parse(storedRecords) : [...INITIAL_FINANCIAL_RECORDS];
      } else {
        this.settings = { ...DEFAULT_SETTINGS };
        this.subscriptions = [];
        this.featuredListings = [];
        this.financialRecords = [...INITIAL_FINANCIAL_RECORDS];
      }
    } catch (e) {
      this.settings = { ...DEFAULT_SETTINGS };
      this.subscriptions = [];
      this.featuredListings = [];
      this.financialRecords = [...INITIAL_FINANCIAL_RECORDS];
    }
  }

  private saveState() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.settings));
        localStorage.setItem(SUBSCRIPTIONS_KEY, JSON.stringify(this.subscriptions));
        localStorage.setItem(FEATURED_KEY, JSON.stringify(this.featuredListings));
        localStorage.setItem(FINANCIAL_RECORDS_KEY, JSON.stringify(this.financialRecords));
      }
      this.notifyListeners();
    } catch (e) {
      this.notifyListeners();
    }
  }

  private notifyListeners() {
    this.listeners.forEach((l) => l());
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  // --- Settings & Mode Switch ---

  public getSettings(): MonetizationSettings {
    return { ...this.settings };
  }

  public updateSettings(partial: Partial<MonetizationSettings>): MonetizationSettings {
    this.settings = {
      ...this.settings,
      ...partial,
      updatedAt: new Date().toISOString()
    };
    this.saveState();
    return this.settings;
  }

  public toggleMonetizationMode(): MonetizationMode {
    const nextMode: MonetizationMode = 
      this.settings.mode === 'FREE_LAUNCH_MODE' ? 'MONETIZATION_ACTIVE' : 'FREE_LAUNCH_MODE';
    this.updateSettings({ mode: nextMode });
    return nextMode;
  }

  public isFreeLaunchMode(): boolean {
    return this.settings.mode === 'FREE_LAUNCH_MODE';
  }

  // --- Subscriptions ---

  public getAllPlans(): SubscriptionPlan[] {
    return [...SUBSCRIPTION_PLANS];
  }

  public getPlanById(planId: string): SubscriptionPlan | undefined {
    return SUBSCRIPTION_PLANS.find((p) => p.id === planId);
  }

  public getUserSubscription(userId: string): UserSubscription | null {
    const sub = this.subscriptions.find((s) => s.userId === userId && s.status === 'ACTIVE');
    return sub || null;
  }

  public subscribeUser(params: {
    userId: string;
    userName: string;
    userRole: string;
    planId: string;
    billingCycle: BillingCycle;
    paymentMode?: 'UPI' | 'CARD' | 'NETBANKING' | 'FREE_LAUNCH';
    transactionRef?: string;
  }): UserSubscription {
    const plan = this.getPlanById(params.planId);
    if (!plan) throw new Error('Invalid subscription plan');

    const isFree = this.isFreeLaunchMode() || plan.tier === 'FREE';
    const rawPrice = isFree ? 0 : (params.billingCycle === 'YEARLY' ? plan.priceYearly : plan.priceMonthly);
    const gstRate = this.settings.gstPercentage;
    const gstPaid = Math.round(rawPrice * (gstRate / (100 + gstRate)));
    const amountPaid = rawPrice;

    const startDate = new Date().toISOString().split('T')[0];
    const end = new Date();
    if (params.billingCycle === 'YEARLY') {
      end.setFullYear(end.getFullYear() + 1);
    } else {
      end.setMonth(end.getMonth() + 1);
    }
    const endDate = end.toISOString().split('T')[0];

    const newSub: UserSubscription = {
      id: `sub_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      userId: params.userId,
      userName: params.userName,
      userRole: params.userRole,
      planId: plan.id,
      tier: plan.tier,
      billingCycle: params.billingCycle,
      startDate,
      endDate,
      status: 'ACTIVE',
      amountPaid,
      gstPaid,
      paymentMode: isFree ? 'FREE_LAUNCH' : (params.paymentMode || 'UPI'),
      transactionRef: params.transactionRef || (isFree ? 'FREE-LAUNCH-PROMO' : `UPI/${Date.now()}`),
      createdAt: new Date().toISOString()
    };

    // Replace any previous active sub for this user
    this.subscriptions = this.subscriptions.filter((s) => s.userId !== params.userId);
    this.subscriptions.unshift(newSub);

    // Record revenue if paid
    if (amountPaid > 0) {
      this.recordRevenue({
        source: 'SUBSCRIPTION',
        description: `${plan.name} (${params.billingCycle}) - ${params.userName}`,
        amount: amountPaid,
        paymentRef: newSub.transactionRef
      });
    }

    this.saveState();
    return newSub;
  }

  // --- Featured Listings ---

  public getActiveFeaturedListings(): FeaturedListing[] {
    const today = new Date().toISOString().split('T')[0];
    return this.featuredListings.filter((f) => f.status === 'ACTIVE' && f.endDate >= today);
  }

  public isUserFeatured(userId: string): boolean {
    const today = new Date().toISOString().split('T')[0];
    return this.featuredListings.some((f) => f.userId === userId && f.status === 'ACTIVE' && f.endDate >= today);
  }

  public bookFeaturedListing(params: {
    userId: string;
    userName: string;
    role: string;
    sector: string;
    city: string;
    durationDays: number;
    paymentRef?: string;
  }): FeaturedListing {
    const isFree = this.isFreeLaunchMode();
    const costPerDay = isFree ? 0 : this.settings.featuredListingRatePerDay;
    const totalCost = costPerDay * params.durationDays;

    const startDate = new Date().toISOString().split('T')[0];
    const end = new Date();
    end.setDate(end.getDate() + params.durationDays);
    const endDate = end.toISOString().split('T')[0];

    const listing: FeaturedListing = {
      id: `feat_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      userId: params.userId,
      userName: params.userName,
      role: params.role,
      sector: params.sector,
      city: params.city,
      startDate,
      endDate,
      durationDays: params.durationDays,
      costPerDay,
      totalCost,
      status: 'ACTIVE',
      boostRank: 2.5, // 2.5x ranking multiplier in GPS search
      createdAt: new Date().toISOString()
    };

    this.featuredListings.unshift(listing);

    if (totalCost > 0) {
      this.recordRevenue({
        source: 'FEATURED_LISTING',
        description: `Featured Listing (${params.durationDays} days) - ${params.userName} (${params.sector})`,
        amount: totalCost,
        paymentRef: params.paymentRef || `UPI/FEAT-${Date.now()}`
      });
    }

    this.saveState();
    return listing;
  }

  // --- Financial Ledger & Accounting (Section 17) ---

  public getFinancialRecords(): FinancialRecord[] {
    return [...this.financialRecords];
  }

  public recordRevenue(params: {
    source: RevenueSource;
    description: string;
    amount: number;
    paymentRef?: string;
  }): FinancialRecord {
    const gstRate = this.settings.gstPercentage;
    const gstAmount = Math.round(params.amount * (gstRate / (100 + gstRate)));
    const netAmount = params.amount - gstAmount;

    const record: FinancialRecord = {
      id: `rev_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      type: 'REVENUE',
      sourceOrCategory: params.source,
      description: params.description,
      amount: params.amount,
      gstRate,
      gstAmount,
      netAmount,
      date: new Date().toISOString().split('T')[0],
      paymentRef: params.paymentRef || `UPI/${Date.now()}`,
      createdAt: new Date().toISOString()
    };

    this.financialRecords.unshift(record);
    this.saveState();

    try {
      setDoc(doc(db, 'owner_financial_records', record.id), record).catch(() => {});
    } catch (e) {}

    return record;
  }

  public recordExpense(params: {
    category: ExpenseCategory;
    description: string;
    amount: number;
    paymentRef?: string;
  }): FinancialRecord {
    const record: FinancialRecord = {
      id: `exp_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      type: 'EXPENSE',
      sourceOrCategory: params.category,
      description: params.description,
      amount: params.amount,
      gstRate: 0,
      gstAmount: 0,
      netAmount: params.amount,
      date: new Date().toISOString().split('T')[0],
      paymentRef: params.paymentRef || `EXP-REF-${Date.now()}`,
      createdAt: new Date().toISOString()
    };

    this.financialRecords.unshift(record);
    this.saveState();

    try {
      setDoc(doc(db, 'owner_financial_records', record.id), record).catch(() => {});
    } catch (e) {}

    return record;
  }

  public getFinancialSummary(): OwnerFinancialSummary {
    const revenues = this.financialRecords.filter((r) => r.type === 'REVENUE');
    const expenses = this.financialRecords.filter((r) => r.type === 'EXPENSE');

    const totalGrossRevenue = revenues.reduce((sum, r) => sum + r.amount, 0);
    const totalGstCollected = revenues.reduce((sum, r) => sum + r.gstAmount, 0);
    const totalNetRevenue = totalGrossRevenue - totalGstCollected;
    const totalExpenses = expenses.reduce((sum, r) => sum + r.amount, 0);
    const netProfit = totalNetRevenue - totalExpenses;

    const revenueBySource: Record<string, number> = {};
    revenues.forEach((r) => {
      revenueBySource[r.sourceOrCategory] = (revenueBySource[r.sourceOrCategory] || 0) + r.amount;
    });

    const expensesByCategory: Record<string, number> = {};
    expenses.forEach((e) => {
      expensesByCategory[e.sourceOrCategory] = (expensesByCategory[e.sourceOrCategory] || 0) + e.amount;
    });

    const activeSubscriptionsCount = this.subscriptions.filter((s) => s.status === 'ACTIVE').length;
    const activeFeaturedListingsCount = this.getActiveFeaturedListings().length;

    return {
      totalGrossRevenue,
      totalGstCollected,
      totalNetRevenue,
      totalExpenses,
      netProfit,
      revenueBySource,
      expensesByCategory,
      activeSubscriptionsCount,
      activeFeaturedListingsCount
    };
  }

  public exportFinancialCSV(): string {
    const summary = this.getFinancialSummary();
    const rows = this.financialRecords.map((r) => [
      r.id,
      r.date,
      r.type,
      `"${r.sourceOrCategory}"`,
      `"${r.description.replace(/"/g, '""')}"`,
      r.amount,
      r.gstAmount,
      r.netAmount,
      `"${r.paymentRef}"`
    ]);

    const header = ['Transaction ID', 'Date', 'Type', 'Category/Source', 'Description', 'Gross Amount (INR)', 'GST 18% (INR)', 'Net Amount (INR)', 'Payment Reference'];

    const summaryRows = [
      ['SUMMARY METRICS', '', '', '', '', '', '', '', ''],
      ['Total Gross Revenue', '', '', '', '', summary.totalGrossRevenue, '', '', ''],
      ['Total GST 18% Collected', '', '', '', '', summary.totalGstCollected, '', '', ''],
      ['Total Net Platform Revenue', '', '', '', '', summary.totalNetRevenue, '', '', ''],
      ['Total Platform Operational Expenses', '', '', '', '', summary.totalExpenses, '', '', ''],
      ['Net Platform Profit / Loss', '', '', '', '', summary.netProfit, '', '', ''],
      ['', '', '', '', '', '', '', '', '']
    ];

    return [
      `"LABOUR BAZAR - OWNER FINANCIAL STATEMENT & GST REPORT"`,
      `"Generated: ${new Date().toLocaleDateString()}"`,
      `"Jurisdiction: Faridabad, Haryana, India"`,
      '',
      ...summaryRows.map((sr) => sr.join(',')),
      header.join(','),
      ...rows.map((r) => r.join(','))
    ].join('\n');
  }
}

export const monetizationService = new MonetizationService();

