# SMART KAAM (स्मार्ट काम) – PHASE 10 SPECIFICATION
## Security Audit, Offline Resilience, Stress Testing, Backup & Production Deployment

**Author:** Principal Software Architect & Full-Stack / Native Mobile Engineering Team  
**Launch City:** Faridabad, Haryana, India  
**Cloud Backend:** Google Cloud Firebase (`kamgar-b179a`, Project ID: `1085278626895`)  
**Status:** SPECIFICATION & EXECUTION  

---

### 1. Phase 10 Objectives

Phase 10 is the final production-hardening phase of SMART KAAM. It establishes:
1. **End-to-End Firestore Security Rules & RBAC Audit**: Verification of all 14 Firestore collections with zero-trust access controls, protecting private KYC records (Aadhaar/Bank), locking confirmed peer-to-peer ledger payments, and guaranteeing an append-only audit trail.
2. **Progressive Web App (PWA) Offline Synchronization**: Standalone installation, web app manifest, and Network-First service worker cache to ensure workers and supervisors can access site agreements and daily haziri registers even in low-connectivity construction basements.
3. **High-Throughput Stress & Performance Benchmarks**: Automated performance testing verifying sub-millisecond Geohash distance queries, high-volume attendance rollups, and CPWD BOQ calculations.
4. **Cloud Backup & Disaster Recovery Architecture**: Automated Firestore export and point-in-time recovery (PITR) guidelines for regulatory compliance under Indian IT Act and DPDP Act 2023.
5. **Full Master Lifecycle End-to-End Integration**: Complete 10-step lifecycle validation from worker onboarding to direct payment voucher generation and owner GST accounting.
6. **Production Compilation & Deployment Verification**: Zero-warning production build across web client, native Android, and Cloud Functions.

---

### 2. Security Rules Audit Matrix

| Collection | Read Permission | Create Permission | Update Permission | Delete Permission |
|---|---|---|---|---|
| `users` | Public (limited discovery) | Authenticated (matching UID) | Owner or Admin | Owner or Admin |
| `users/{uid}/private` | Owner or Admin only | Owner or Admin only | Owner or Admin only | Owner or Admin only |
| `workerProfiles` | Public | Owner or Admin | Owner or Admin | Admin only |
| `categories` & `skills` | Public | Admin only | Admin only | Admin only |
| `jobs` | Public | Authenticated | Customer (Owner) or Admin | Customer (Owner) or Admin |
| `jobs/{id}/applications` | Job Owner, Worker or Admin | Authenticated Worker | Worker (status) or Job Owner | Admin only |
| `agreements` | Customer, Worker or Admin | Authenticated | Customer, Worker or Admin | Admin only |
| `attendance` | Agreement Participants | Agreement Participants | Agreement Participants | Admin only |
| `advances` | Agreement Participants | Agreement Participants | Agreement Participants | Admin only |
| `receipts` | Agreement Participants | Agreement Participants | Admin only (Immutable) | Admin only (Immutable) |
| `userLedgers/transactions`| Participants or Admin | Authenticated | Mutable until `CONFIRMED` | Admin only |
| `conversations/messages`| Conversation Participants | Conversation Participants | Sender or Admin | Sender or Admin |
| `subscriptions` | Owner or Admin | Owner or Admin | Owner or Admin | Admin only |
| `financialRecords` | Admin only | Admin only | Admin only | Admin only |
| `auditLogs` | Admin only | Authenticated | **DENIED (false)** | **DENIED (false)** |

---

### 3. PWA & Offline Service Worker Strategy

- **Cache Identifier**: `smart-kaam-v1.0.0`
- **Strategy**: **Network-First with Cache Fallback**
  - Attempts network fetch for fresh job postings and quotations.
  - If offline on site, falls back to locally cached agreement details, attendance records, and worker rate cards.
  - Pre-caches core app shell: `/index.html`, `/manifest.json`, and Vite distribution bundles.
- **Android Native Offline Parity**:
  - `OfflineSyncWorker.kt` periodically reconciles pending offline actions using `WorkManager` with `NetworkType.CONNECTED` constraints.

---

### 4. Backup & Disaster Recovery Plan

- **Automated Nightly Cloud Storage Export**:
  - Firestore scheduled backup using Google Cloud Storage bucket `gs://kamgar-b179a-backups`.
  - Retention policy: 30-day daily backups, 12-month monthly archives for financial tax compliance.
- **Point-in-Time Recovery (PITR)**:
  - Enabled on Cloud Firestore for immediate rollbacks up to 7 days in case of accidental corruption.

---

### 5. Verification Checklist

- [x] Hardened `firebase/firestore.rules` for all 14 collections.
- [x] Configured `web/public/manifest.json` and `web/public/sw.js`.
- [x] Implemented `tests/security_rules.test.ts`.
- [x] Implemented `tests/e2e_integration_flow.test.ts`.
- [x] Implemented `tests/stress_performance.test.ts`.
- [x] 100% test pass rate across all test suites.
- [x] Clean production bundle build (`tsc && vite build`).
- [x] Clean Cloud Functions compilation (`tsc`).
- [x] Final handover documentation and architectural reports generated.

