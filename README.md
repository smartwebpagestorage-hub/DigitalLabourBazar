# SMART KAAM (स्मार्ट काम)
### Complete Indian Labour Marketplace, Construction Services, Project Estimation, Material Marketplace, Payment & Management Ecosystem

**Launch Hub**: Faridabad, Haryana, India  
**Expansion Plan**: Delhi NCR, Haryana, Pan-India  
**Platforms**: React TypeScript PWA Web App & Native Android (Kotlin + XML)  
**Backend**: Google Cloud Firebase (Auth, Firestore, Cloud Functions, Storage, Messaging, App Check)  
**Payment Model**: 100% Direct Payment to Workers (Zero-Escrow, Transparent Udhaar & Advance Ledger)

---

## 🏗️ Repository Architecture

```
SMART-KAAM/
├── web/                     # React 18+ Vite TypeScript Responsive PWA
│   ├── src/
│   │   ├── components/      # UI components (Header, Footer, RegisterWizard, LoginModal, Profile, RoleGrid)
│   │   ├── context/         # AuthContext (with Demo Personas) & LanguageContext (Bilingual)
│   │   └── services/        # Firebase Client SDK & Emulators
│   ├── public/              # PWA manifest.json & web icons
│   └── package.json
│
├── android/                 # Genuine Native Android Application (Kotlin + XML)
│   ├── app/src/main/
│   │   ├── java/in/smartkaam/
│   │   │   ├── data/model/          # User, Location, Verification models
│   │   │   ├── data/repository/     # Auth & Firestore Repository
│   │   │   ├── ui/auth/             # LoginActivity & RegisterActivity
│   │   │   ├── ui/profile/          # ProfileActivity (Dual Mode Switcher)
│   │   │   └── ui/viewmodel/        # AuthViewModel (StateFlow, Coroutines)
│   │   └── res/
│   │       ├── layout/              # Material Design XML layouts
│   │       ├── values/strings.xml   # Full English dictionary
│   │       └── values-hi/strings.xml# Full Hindi dictionary
│   └── build.gradle.kts
│
├── firebase/                # Shared Backend Configuration
│   ├── firestore.rules      # Enterprise RBAC & Sensitive Location Privacy
│   ├── storage.rules        # Photo, portfolio & KYC storage policies
│   ├── firestore.indexes.json # Composite indexes for Geohash & role search
│   └── firebase.json        # Emulator & hosting configuration
│
├── functions/               # Firebase Cloud Functions (TypeScript)
│   ├── src/index.ts         # User triggers, custom claims (isWorker, isCustomer, admin), audit logs
│   └── package.json
│
├── shared/                  # Monorepo Core Types & Utilities
│   ├── types/user.ts        # Role codes, User types, Locations, Verification
│   ├── types/skills.ts      # Rate units, Worker skill rates, categories
│   ├── constants/roles.ts   # All 22 Indian construction & trade roles
│   ├── constants/locations.ts # Faridabad sectors, coordinates, PIN codes
│   ├── constants/localization.ts # Master Hindi & English dictionary
│   ├── utils/geo.ts         # Geohash generator & Haversine distance calculator
│   └── utils/validators.ts  # Indian Mobile (+91) & PIN code (121xxx) validators
│
├── documentation/           # System Documentation
│   ├── ARCHITECTURE_MASTER_PLAN.md # Blueprint, monetization, 10 phases
│   ├── DATABASE_SCHEMA.md          # Firestore schema, sub-collections, indexes
│   └── PHASE_1_SPECIFICATION.md    # Phase 1 scope & deliverables
│
└── tests/                   # Automated Vitest Suite
    ├── roles.test.ts        # 22 roles validation & localization
    ├── validators.test.ts   # +91 mobile & 6-digit PIN validation
    └── geo.test.ts          # Geohash & Haversine distance accuracy
```

---

## 🛠️ The 22 Supported Roles

| # | Role Code | English Title | Hindi Title (हिंदी) | Suggested Unit |
|---|-----------|---------------|-------------------|----------------|
| 1 | `LABOUR` | Labour / Helper | मजदूर / हेल्पर | Per Day |
| 2 | `MASON` | Mason / Raj Mistri | राज मिस्त्री | Per Day / Per Sq Ft |
| 3 | `CARPENTER` | Carpenter | बढ़ई / कारपेंटर | Per Day / Per Piece |
| 4 | `ELECTRICIAN` | Electrician | इलेक्ट्रीशियन | Per Room / Per Point |
| 5 | `PLUMBER` | Plumber | प्लंबर / नलसाज | Per Room / Per Visit |
| 6 | `PAINTER` | Painter / Putty Worker | पेंटर / पुट्टी वाला | Per Sq Ft |
| 7 | `WELDER` | Welder / Fabricator | वेल्डर / फैब्रिकेटर | Per Sq Ft / Per Day |
| 8 | `TILE_MARBLE` | Tile & Marble Worker | टाइल व मार्बल कारीगर | Per Sq Ft |
| 9 | `FLOORING` | Flooring Worker | फ्लोरिंग कारीगर | Per Sq Ft |
| 10 | `POP_WORKER` | POP Worker | पीओपी कारीगर | Per Sq Ft |
| 11 | `FALSE_CEILING` | False Ceiling Worker | फॉल्स सीलिंग कारीगर | Per Sq Ft |
| 12 | `AC_TECHNICIAN` | AC Technician | एसी मैकेनिक | Per Visit / Per Piece |
| 13 | `CIVIL_ENGINEER` | Civil Engineer | सिविल इंजीनियर | Per Visit / Per Project |
| 14 | `ARCHITECT` | Architect | वास्तुकार / आर्किटेक्ट | Per Sq Ft / Per Map |
| 15 | `INTERIOR_DESIGNER`| Interior Designer | इंटीरियर डिजाइनर | Per Sq Ft |
| 16 | `STRUCTURAL_ENG` | Structural Engineer | स्ट्रक्चरल इंजीनियर | Per Project |
| 17 | `SITE_SUPERVISOR` | Site Supervisor | साइट सुपरवाइजर | Per Day |
| 18 | `CONTRACTOR` | Contractor / Thekedar | ठेकेदार / कांट्रेक्टर | Per Sq Ft / Turnkey |
| 19 | `CONSTRUCTION_CO` | Construction Company | निर्माण कंपनी | Per Project |
| 20 | `MATERIAL_SUPPLIER`| Material Supplier | सामग्री सप्लायर | Per Item / Ton / Truck |
| 21 | `CUSTOMER` | Customer / Homeowner | ग्राहक / मकान मालिक | N/A |
| 22 | `OTHER_PRO` | Other Professionals | अन्य पेशेवर (वास्तु, सर्वेयर) | Per Visit |

---

## 🚀 How to Run the Web Application

1. **Install Dependencies**:
   ```bash
   cd web
   npm install
   ```
2. **Start Vite Development Server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.
3. **Run Unit Tests**:
   ```bash
   npm test
   ```
4. **Build Production Bundle**:
   ```bash
   npm run build
   ```

---

## 📱 How to Run the Native Android Application

1. Open **Android Studio** (Hedgehog, Iguana, Koala or newer).
2. Select **Open an Existing Project** and choose the `SMART-KAAM/android` folder.
3. Android Studio will synchronize Gradle files using Kotlin DSL (`build.gradle.kts`).
4. Connect an Android phone via USB debugging or start an Android Virtual Device (AVD with API 34).
5. Click **Run 'app'** (`Shift + F10`).
6. Toggle language inside the app or change system language between English and Hindi to experience native localization.

---

## 🔒 Security & Privacy Features

- **Exact Address Privacy**: Only locality, sector, and approximate distance (e.g., "Sector 15, Faridabad - 2.4 km away") are shown publicly. Exact house numbers remain confidential.
- **Direct Payment Protection**: Platform does not hold customer payments in escrow; direct cash, UPI, or bank transfers are logged into mutual ledgers.
- **RBAC & Custom Claims**: Firestore security rules restrict category and skill additions to Super Admins, while preventing tampering with confirmed payment records.

