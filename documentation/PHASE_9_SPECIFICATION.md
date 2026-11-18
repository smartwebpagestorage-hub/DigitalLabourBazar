# SMART KAAM (स्मार्ट काम) - PHASE 9 SPECIFICATION
**Native Android Full Integration, WorkManager, Firebase Cloud Messaging (FCM) & Play Store Readiness**  
*Aligned with Sections 2 & 19 of Master Business & Technical Specification*

---

## 1. Native Android Architecture & Dependencies (Section 2)
1. **Core Stack**:
   - Language: **Kotlin** (100% Native)
   - Architecture: **MVVM (Model-View-ViewModel) + Repository Pattern**
   - UI: **Android Jetpack + Material Design 3 Components + XML Layouts**
   - Package Name: **`in.smartkaam`**
   - Cloud Backend: **Firebase Android SDK (`kamgar-b179a`)**
     - Firebase Authentication (Phone OTP & Email)
     - Cloud Firestore (Real-time sync)
     - Firebase Storage (Site photos, verification documents)
     - Firebase Cloud Messaging (FCM) (Push notifications)
2. **Offline Resilience with Android Jetpack WorkManager**:
   - `OfflineSyncWorker`: Executes when device reconnects to network (`NetworkType.CONNECTED`).
   - Automatically pushes cached daily attendance records, daily site logs, and quotations recorded offline at construction sites.

---

## 2. Push Notification Channels & FCM Messaging (Section 19)

| Channel ID | Name (English) | Name (Hindi) | Importance | Purpose |
|---|---|---|:---:|---|
| `channel_jobs` | Job Alerts & Bids | काम व निविदाएं | HIGH | Alerts workers of new jobs posted within their GPS radius in Faridabad |
| `channel_chat` | Messages & Chat | संदेश व चैट | HIGH | Instant messaging alerts between customers and workers |
| `channel_agreements` | Contracts & Milestones | अनुबंध व माइलस्टोन | HIGH | Notification when a milestone is completed, photo submitted, or agreement signed |
| `channel_payments` | Payments & Wages | मजदूरी व भुगतान | HIGH | Instant voucher notification when a direct payment is recorded |

---

## 3. Unified Navigation Launcher (`MainActivity`)
The native app features a unified Material Design dashboard linking to all 12 platform modules:
1. **Worker Marketplace** (`WorkerSearchActivity`)
2. **Jobs Board & Bidding** (`JobsBoardActivity`)
3. **Smart Cost Calculator** (`CostCalculatorActivity`)
4. **BOQ Construction Estimator** (`BOQEstimatorActivity`)
5. **Material Marketplace** (`MaterialMarketplaceActivity`)
6. **Real-Time Messenger** (`ChatActivity`)
7. **Digital Work Agreement** (`WorkAgreementActivity`)
8. **Live Project Tracker** (`ProjectTrackerActivity`)
9. **Daily Haziri & Wages** (`AttendanceActivity`)
10. **Direct Payment Ledger** (`PaymentLedgerActivity`)
11. **Subscriptions & Boost** (`SubscriptionsActivity`)
12. **Super Admin Control** (`SuperAdminActivity` / `OwnerFinanceActivity`)

---

## 4. Production Security & Play Store Readiness
- Full Android 14 (API 34) runtime permission handling (`POST_NOTIFICATIONS`, `ACCESS_FINE_LOCATION`, `CAMERA`).
- `proguard-rules.pro` rules to protect Firebase Firestore serializers, WorkManager, Coroutines, and Data models from minification issues.
