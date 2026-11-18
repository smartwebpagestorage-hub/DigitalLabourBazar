# SMART KAAM – Cloud Firestore Database Schema & Data Models

This document specifies the complete NoSQL schema design in Google Cloud Firestore for SMART KAAM. The schema supports real-time multi-platform synchronization across the React Web PWA and the Native Android application.

---

## 1. Top-Level Collections Overview

```
firestore-root
│
├── users/                     # Core identity, credentials, roles, settings
│   └── {userId}/
│       ├── private/           # Highly sensitive (Aadhaar/PAN hash, bank details)
│       └── notifications/     # User-specific push and in-app alerts
│
├── workerProfiles/            # Worker-specific profiles, aggregate ratings, bio
│   └── {workerId}/
│       └── skills/            # Sub-collection: granular skill rates & units
│
├── professionalProfiles/      # Engineers, architects, interior designers
├── contractorProfiles/        # Turnkey contractors & construction companies
├── supplierProfiles/          # Material store owners, delivery areas
│   └── {supplierId}/
│       └── products/          # Catalog items, rates, stock status
│
├── categories/                # Admin dynamic categories (Masonry, Plumbing, etc.)
│   └── {categoryId}/
│       └── skills/            # Associated skills under this category
│
├── rateUnits/                 # Dynamic units: Per Day, Per Sq Ft, Per Running Ft
├── suggestedRates/            # Benchmark market rate guidelines by city
│
├── jobs/                      # Posted requirements and job leads
│   └── {jobId}/
│       └── applications/      # Worker/Contractor bids & proposals
│
├── quotations/                # Detailed multi-item quotation estimates
├── workAgreements/            # Legally drafted digital contracts
├── projects/                  # Active execution dashboards
│   └── {projectId}/
│       ├── milestones/        # Project stages & verification checks
│       ├── attendance/        # Daily worker roll-call & wage calculations
│       └── photos/            # Progress photo log with GPS stamps
│
├── estimates/                 # Customer BOQ & Cost Calculator calculations
├── conversations/             # Real-time Chat threads
│   └── {conversationId}/
│       └── messages/          # Text, images, audio notes, location pins
│
├── userLedgers/               # Direct customer-worker financial accounting
│   └── {ledgerId}/
│       └── transactions/      # Advances, daily payments, outstanding balances
│
├── subscriptions/             # Premium plan purchases (Razorpay verified)
├── subscriptionPlans/         # Dynamic pricing tiers configured by Super Admin
├── companyAccounting/         # Owner revenue, platform fee ledger, overheads
├── supportTickets/            # Customer care, complaints, dispute escalation
└── auditLogs/                 # Immutable security and compliance event logs
```

---

## 2. Detailed Collection Schemas

### 2.1 `users` Collection
Document ID: `userId` (Firebase Auth UID)

```typescript
interface UserDocument {
  id: string;                      // Firebase Auth UID
  fullName: string;                // "Rajesh Sharma"
  mobileNumber: string;            // "+919876543210" (E.164 format)
  email: string | null;            // "rajesh@example.com"
  photoURL: string | null;         // Firebase Storage CDN URL
  userType: 'WORKER' | 'CUSTOMER' | 'CONTRACTOR' | 'PROFESSIONAL' | 'SUPPLIER' | 'ADMIN';
  primaryRole: RoleCode;           // e.g. 'MASON', 'LABOUR', 'CUSTOMER'
  secondaryRoles: RoleCode[];      // Array of additional roles
  activeMode: 'WORKER' | 'CUSTOMER'; // Dual mode toggle
  isWorker: boolean;               // True if capable of receiving work requests
  isCustomer: boolean;             // True if capable of posting jobs/hiring
  
  // Location Data
  location: {
    state: string;                 // "Haryana"
    district: string;              // "Faridabad"
    city: string;                  // "Faridabad"
    sector: string;                // "Sector 15"
    locality: string;              // "Main Market / Block B"
    pinCode: string;               // "121007"
    geohash: string;               // "ttng..." (precision 7: ~150m)
    coordinates: {
      latitude: number;            // 28.4089
      longitude: number;           // 77.3178
    };
    addressConfidential: boolean;  // Always true for public view
  };

  // Profile Status & Verification
  verification: {
    isPhoneVerified: boolean;
    isEmailVerified: boolean;
    isIdentityVerified: boolean;   // KYC / Govt ID badge
    isSkillVerified: boolean;      // Trade certificate or field inspection
    badgeType: 'NONE' | 'BRONZE' | 'SILVER' | 'GOLD';
    verifiedAt?: Timestamp;
  };

  preferredLanguage: 'hi' | 'en';  // User's default interface language
  deviceTokens: string[];          // FCM push notification tokens
  createdAt: Timestamp;
  updatedAt: Timestamp;
  isBlocked: boolean;
  isDeleted: boolean;
}
```

### 2.2 `workerProfiles` & Granular `skills` Sub-collection
Document ID: `userId`

```typescript
interface WorkerProfileDocument {
  userId: string;
  bio: string;                     // "15 years experience in house construction & RCC"
  experienceYears: number;         // 12
  qualifications: string[];        // ["ITI Masonry", "Safety Certified"]
  serviceRadiusKm: number;         // 15 km
  currentAvailability: 'AVAILABLE' | 'BUSY' | 'ON_LEAVE';
  ratingAverage: number;           // 4.8
  ratingCount: number;             // 34
  completedJobsCount: number;      // 52
  portfolioImages: string[];       // URLs to past project photos
  preferredPaymentMode: ('CASH' | 'UPI' | 'BANK_TRANSFER')[];
  upiId?: string;                  // Optional for direct customer UPI
}

// Sub-collection: /workerProfiles/{workerId}/skills/{skillId}
interface WorkerSkillRateDocument {
  id: string;                      // Skill slug / ID (e.g., 'brick_masonry')
  skillNameEn: string;             // "Brick Masonry"
  skillNameHi: string;             // "ईंट चुनाई कार्य"
  categoryId: string;              // "masonry"
  rateUnit: RateUnitCode;          // 'PER_DAY' | 'PER_SQ_FT' | 'PER_RUNNING_FT'
  standardRate: number;            // e.g. 900
  minimumRate: number;             // e.g. 800
  isNegotiable: boolean;           // true
  rateOnRequest: boolean;          // false
  experienceInSkillYears: number;  // 10
  updatedAt: Timestamp;
}
```

### 2.3 `categories` & `skills` Collection (Dynamic Admin Management)
Document ID: `categoryId` (e.g., `masonry`, `flooring`, `painting`)

```typescript
interface CategoryDocument {
  id: string;                      // "flooring"
  nameEn: string;                  // "Flooring & Tiling"
  nameHi: string;                  // "फ्लोरिंग और टाइल"
  icon: string;                    // Lucide icon name or image URL
  displayOrder: number;            // 1, 2, 3...
  isActive: boolean;
  subcategories: {
    id: string;
    nameEn: string;
    nameHi: string;
  }[];
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// Document in /skills/{skillId}
interface SkillDocument {
  id: string;                      // "vinyl_flooring"
  categoryId: string;              // "flooring"
  nameEn: string;                  // "Vinyl Flooring"
  nameHi: string;                  // "विनाइल फ्लोरिंग"
  defaultUnit: RateUnitCode;       // "PER_SQ_FT"
  allowedUnits: RateUnitCode[];    // ["PER_SQ_FT", "PER_SQ_MTR", "PER_ROOM"]
  suggestedRateMin: number;        // ₹25
  suggestedRateMax: number;        // ₹45
  isActive: boolean;
  createdByAdminId: string;
}
```

### 2.4 `estimates` (BOQ & Construction Cost Calculator)
Document ID: Auto-generated

```typescript
interface EstimateDocument {
  id: string;
  customerId: string;
  projectType: 'NEW_HOUSE' | 'RENOVATION' | 'ROOM_RENOVATION' | 'PAINTING' | 'FLOORING';
  title: string;                   // "3 BHK Ground Floor Renovation - Sector 15"
  
  measurements: {
    plotAreaSqFt?: number;
    builtUpAreaSqFt: number;
    floorsCount: number;
    roomsCount: number;
    wallAreaSqFt: number;
    ceilingAreaSqFt: number;
  };
  
  boqItems: {
    itemNumber: number;
    description: string;
    category: string;
    quantity: number;
    unit: string;
    materialRate: number;
    labourRate: number;
    totalMaterialCost: number;
    totalLabourCost: number;
    itemTotal: number;
  }[];
  
  materialSummary: {
    cementBags: number;
    sandCuFt: number;
    aggregateCuFt: number;
    steelKg: number;
    bricksCount: number;
    paintLiters: number;
  };
  
  totals: {
    totalMaterialCost: number;
    totalLabourCost: number;
    equipmentCost: number;
    transportationCost: number;
    wastagePercentage: number;     // e.g. 5%
    wastageCost: number;
    contingencyPercentage: number; // e.g. 3%
    totalEstimatedAmount: number;
  };
  
  disclaimer: "Estimate is indicative and actual quantities and costs may vary after site inspection.";
  createdAt: Timestamp;
  status: 'DRAFT' | 'SAVED' | 'CONVERTED_TO_JOB';
}
```

### 2.5 `userLedgers` & `transactions` (Direct Payment Tracking)
Document ID: Auto-generated per Customer-Worker pair / Project

```typescript
interface UserLedgerDocument {
  id: string;
  projectId?: string;
  customerId: string;
  workerId: string;
  totalAgreedAmount: number;
  totalAdvancePaid: number;
  totalPaymentsConfirmed: number;
  currentOutstandingBalance: number; // agreed - advance - confirmed
  lastUpdated: Timestamp;
  status: 'ACTIVE' | 'SETTLED' | 'DISPUTED';
}

interface LedgerTransactionDocument {
  id: string;
  ledgerId: string;
  amount: number;
  paymentType: 'ADVANCE' | 'DAILY_WAGE' | 'MILESTONE' | 'EXTRA_MATERIAL' | 'FINAL_SETTLEMENT';
  paymentMode: 'CASH' | 'DIRECT_UPI' | 'BANK_TRANSFER';
  transactionReference?: string;   // UPI UTR or Cheque number
  recordedByUserId: string;        // Who logged it
  confirmationStatus: 'PENDING' | 'CONFIRMED' | 'DISPUTED';
  confirmedAt?: Timestamp;
  receiptPhotoURL?: string;
  notes?: string;
  createdAt: Timestamp;
}
```

---

## 3. Indexing and Security Rules Strategy

- **Geohash Queries**: Range queries on `location.geohash` combined with `primaryRole` and `verification.isPhoneVerified`.
- **Composite Indexes**:
  1. `workerProfiles`: `experienceYears DESC, ratingAverage DESC`
  2. `jobs`: `location.city ASC, status ASC, createdAt DESC`
  3. `ledgerTransactions`: `ledgerId ASC, createdAt DESC`
- **Security Rules**:
  - Exact phone number and full address hidden unless user is authenticated and has an active conversation, bid, or agreement with the worker.
  - Payment transactions are immutable once confirmed; disputes open an escalation thread.

