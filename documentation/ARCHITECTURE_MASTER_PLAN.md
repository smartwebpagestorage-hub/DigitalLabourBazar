# SMART KAAM – Master Architecture Plan & System Blueprint
**Platform**: Complete Indian Labour Marketplace, Construction Services, Project Estimation, Material Marketplace, Payment, Business & Management Ecosystem  
**Launch City**: Faridabad, Haryana, India (Scalable Pan-India)  
**Architecture Grade**: Production-Ready, Secure, Scalable, Bilingual (Hindi & English)

---

## 1. Executive Summary & Vision

SMART KAAM (स्मार्ट काम) is a unified digital ecosystem designed to transform India’s informal and fragmented construction, skilled trades, labour, and home renovation sectors.

Unlike basic yellow-page directories or gig platforms that take high intermediary cuts, SMART KAAM empowers workers and customers through:
1. **Direct Work & Direct Payment**: Customers pay workers directly (Cash, UPI, NEFT) without the platform locking their working capital.
2. **Multi-Skill & Granular Rates**: A mason who also does tile fitting and plaster work can configure distinct per-day, per-sq-ft, or per-piece rates for each skill.
3. **Smart Cost Calculator & BOQ Estimator**: Interactive estimation for materials (cement, sand, bricks, steel) and labour wages with PDF/Excel export.
4. **Dynamic Marketplace & Admin Engine**: Complete control over categories, skills, units, rates, and locations without writing code.
5. **Unified Dual Platform**: React TypeScript PWA Web App and Native Android (Kotlin + XML) sharing the same real-time Firebase Cloud Firestore backend.
6. **Worker-First Bilingual Accessibility**: Fully localized in simple Hindi (हिंदी) and English, optimized for 2G/3G connectivity with offline resilience.

---

## 2. Target Geography & Expansion Strategy

```
Phase 1 (Launch): Faridabad, Haryana (NIT, Ballabgarh, Old Faridabad, Greater Faridabad / Neharpar, Sectors 1-89)
       │
       ▼
Phase 2: Delhi NCR (Gurugram, Noida, Greater Noida, Ghaziabad, New Delhi)
       │
       ▼
Phase 3: Haryana Hubs (Sonipat, Panipat, Rohtak, Karnal, Hisar, Ambala)
       │
       ▼
Phase 4: Pan-India Expansion (State by State, Tier 1, 2, and 3 Industrial & Residential Belts)
```

### City Architecture Data Isolation & Discovery
Each record (worker, job, material supplier, rate) is tagged with:
- `state`: e.g., "Haryana"
- `district`: e.g., "Faridabad"
- `city`: e.g., "Faridabad"
- `sector`: e.g., "Sector 15"
- `pinCode`: e.g., "121007"
- `geohash`: 6 to 9-character Geohash for fast bounding-box queries
- `coordinates`: `{ latitude: 28.4089, longitude: 77.3178 }`

---

## 3. Technology Stack & Multi-Platform Architecture

```
┌────────────────────────────────────────────────────────────────────────┐
│                          SMART KAAM CLIENTS                            │
├───────────────────────────────────┬────────────────────────────────────┤
│         WEB APPLICATION           │      NATIVE ANDROID APPLICATION    │
│  - React 18+ & TypeScript         │  - Kotlin & Android Jetpack        │
│  - Vite & Tailwind CSS            │  - XML Material Design UI          │
│  - PWA (Service Workers, Offline) │  - ViewModel, Coroutines, StateFlow│
│  - Lucide Icons & Headless UI     │  - Navigation Component            │
│  - jsPDF & SheetJS (BOQ & Ledger) │  - WorkManager & FCM Native        │
└───────────────────────────────────┴────────────────────────────────────┘
                                     │
                                     ▼
┌────────────────────────────────────────────────────────────────────────┐
│                        SHARED FIREBASE BACKEND                         │
├────────────────────────────────────────────────────────────────────────┤
│  - Firebase Authentication: Phone OTP, Email/Password, Custom Claims  │
│  - Cloud Firestore: Real-time NoSQL, Geohash Indexing, Sub-collections │
│  - Firebase Cloud Storage: Profile avatars, KYC proofs, BOQ PDFs       │
│  - Firebase Cloud Functions (Node.js/TS): Ledger integrity, Webhooks  │
│  - Firebase Cloud Messaging (FCM): Instant job alerts, chat & updates  │
│  - Firebase App Check: Device integrity & anti-scraping protection     │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 4. Multi-Role Ecosystem (22 Standard Roles)

SMART KAAM supports 22 standardized roles categorized into 6 tiers:

| Tier | Role Code | Role Name (English) | Role Name (Hindi) | Default Capabilities |
|------|-----------|---------------------|-------------------|----------------------|
| **1. Unskilled / Helper** | `LABOUR` | Labour / Helper | मजदूर / हेल्पर | Daily/hourly wage, basic construction assistance |
| **2. Skilled Trades (Mistri & Artisans)** | `MASON` | Mason / Raj Mistri | राज मिस्त्री | Brickwork, plastering, foundation, concrete |
| | `CARPENTER` | Carpenter | बढ़ई / कारपेंटर | Furniture, doors, windows, woodwork |
| | `ELECTRICIAN` | Electrician | इलेक्ट्रीशियन | Wiring, MCB, switchboards, lighting |
| | `PLUMBER` | Plumber | प्लंबर / नलसाज | Sanitary, pipe fitting, water tank, drainage |
| | `PAINTER` | Painter | पेंटर / पुट्टी वाला | Wall painting, putty, texture, exterior polish |
| | `WELDER` | Welder / Fabricator | वेल्डर / फैब्रिकेटर | Iron gates, grills, sheds, steel fabrication |
| | `TILE_MARBLE` | Tile & Marble Worker | टाइल व मार्बल कारीगर | Floor tiles, granite counter, wall cladding |
| | `FLOORING` | Flooring Worker | फ्लोरिंग कारीगर | Kota stone, epoxy, wooden, vinyl flooring |
| | `POP_WORKER` | POP Worker | पीओपी कारीगर | Plaster of Paris designs, cornices, mouldings |
| | `FALSE_CEILING` | False Ceiling Worker | फॉल्स सीलिंग कारीगर | Gypsum ceiling, grid ceiling, PVC panels |
| | `AC_TECHNICIAN` | AC Technician | एसी मैकेनिक | Installation, servicing, copper piping, gas |
| **3. Engineering & Architecture** | `CIVIL_ENGINEER` | Civil Engineer | सिविल इंजीनियर | Structural planning, site inspection, quality |
| | `ARCHITECT` | Architect | वास्तुकार / आर्किटेक्ट | Floor plans, 3D elevations, municipal approvals |
| | `INTERIOR_DESIGNER`| Interior Designer | इंटीरियर डिजाइनर | Modular kitchens, wardrobes, lighting concepts |
| | `STRUCTURAL_ENG` | Structural Engineer | स्ट्रक्चरल इंजीनियर | RCC design, beam-column load calculations |
| | `SITE_SUPERVISOR` | Site Supervisor | साइट सुपरवाइजर | Daily labour handling, material tracking, progress|
| **4. Contracting & Execution** | `CONTRACTOR` | Contractor / Thekedar | ठेकेदार / कांट्रेक्टर | Turnkey labour or material-with-labour contracts |
| | `CONSTRUCTION_CO` | Construction Company | निर्माण कंपनी | Commercial, institutional & large residential projects |
| **5. Material & Supply Chain** | `MATERIAL_SUPPLIER`| Material Supplier | सामग्री सप्लायर | Cement, sand, bricks, steel, tiles, paint |
| **6. Consumer & Services** | `CUSTOMER` | Customer / Homeowner | ग्राहक / मकान मालिक | Search, hire, calculate cost, compare quotes |
| | `OTHER_PRO` | Other Professionals | अन्य पेशेवर | Vastu consultants, surveyors, soil testers |

> **Dual-Mode Capability**: Any user registered as a skilled professional or worker can toggle into **Customer Mode** with one tap to hire other trades for their own house or subcontracting jobs.

---

## 5. 10-Phase Engineering Development Roadmap

```
Phase 1: Architecture, Repository Setup, Firebase, Authentication, Registration, Roles and Profiles
Phase 2: Dynamic Categories, Multiple Skills, Individual Rates, GPS & Worker Search
Phase 3: Jobs, Applications, Cost Calculator, Rate Comparison & Quotations
Phase 4: BOQ, Measurement Calculator, Material Estimation & Material Marketplace
Phase 5: Chat, Notifications, Work Agreements & Project Management
Phase 6: Attendance, Wages, Advance, User Ledger & Direct Payment Records
Phase 7: Subscriptions, Featured Listings, Commission & Company Accounting
Phase 8: Complete Admin Dashboard, Verification, Complaints & Reports
Phase 9: Native Android Application using Kotlin and XML
Phase 10: Security Audit, Performance, Backup, Testing & Production Deployment
```

---

## 6. Financial Architecture & Separation of Concerns

### A. Direct User-to-Worker Payments (No Escrow / Zero Holding)
1. Customer pays Worker/Contractor directly using Cash, direct UPI (GPay, PhonePe, Paytm, BHIM), or IMPS/NEFT.
2. The platform acts as the **System of Record & Ledger**:
   - Total Agreed Project Amount
   - Advances Paid & Confirmed
   - Daily/Milestone Payments
   - Remaining Udhaar / Outstanding Balance
3. **Mutual Confirmation Mechanism**: When Customer or Worker logs a payment, it enters `PENDING_CONFIRMATION` until the opposite party approves or disputes it.

### B. SMART KAAM Platform Revenue (Integrated Payment Gateway)
SMART KAAM's own income is collected via Razorpay / Cashfree:
- **Worker/Contractor Premium Subscriptions** (₹49/mo, ₹149/mo, ₹299/mo)
- **Featured Listings & Top Badges** (₹29/7-days, ₹99/15-days)
- **Platform/Lead Fees** (Configurable by Admin, Free initially at Launch)
- All platform transactions are cryptographically verified via Cloud Functions webhooks before granting subscription perks.

---

## 7. Data Privacy, Safety & Regulatory Compliance

1. **Address Privacy**: Exact house numbers and residential addresses are NEVER shown publicly. Only locality, sector, city, and approximate distance (e.g., "Sector 15, Faridabad - 2.4 km away") are displayed.
2. **Contact Number Protection**: Direct calls and chats require logged-in verification. Anti-scraping rate limits prevent data harvesting.
3. **Regulatory Adherence**: Fully compliant with the Indian Information Technology Act, 2000, and the Digital Personal Data Protection (DPDP) Act, 2023. No unlicensed lending, no hidden interest calculations, and no custodial wallet holding.

