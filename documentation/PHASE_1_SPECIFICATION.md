# SMART KAAM – Phase 1 Specification & Implementation Scope

**Phase 1 Focus**: Architecture, Repository Setup, Firebase, Authentication, Registration, Roles and Profiles.

---

## 1. Deliverables Checklist

### Shared Core (`shared/`)
- [x] Complete TypeScript interfaces for User, WorkerProfile, Location, GeoPoint, Verification, Roles, and RateUnits.
- [x] Master Constants for all 22 roles with English and Hindi translations, category groupings, and role capabilities.
- [x] Faridabad & Delhi NCR location constants (Sectors 1-89, Ballabgarh, Old Faridabad, NIT, Neharpar, PIN Codes).
- [x] Geohash generator and Haversine distance calculator.
- [x] Validation utilities for Indian mobile numbers (+91), PIN codes (121xxx), email formats, and passwords.
- [x] Master Bilingual Dictionary (English & Hindi) for Navigation, Authentication, Roles, Form Labels, and Validation.

### Firebase Backend Configuration (`firebase/` & `functions/`)
- [x] `firestore.rules`: Enterprise RBAC, immutable transactions, location privacy protection.
- [x] `storage.rules`: Profile photo, verification ID, and document upload permissions.
- [x] `firestore.indexes.json`: Composite indexing configuration for geohashes and worker filters.
- [x] `firebase.json`: Emulator, hosting, and functions binding.
- [x] `functions/`: Server-side trigger hooks for user creation, custom claims assignment (`isWorker`, `isCustomer`, `isAdmin`), and account deletion hygiene.

### Responsive Web Application (`web/`)
- [x] Vite + React 18+ + TypeScript + Tailwind CSS setup.
- [x] PWA configuration (Manifest, Service Worker, Mobile App install prompt).
- [x] Bilingual Context (`LanguageContext`) with instant language switching (English ⇄ Hindi) anywhere in the app.
- [x] Auth Context (`AuthContext`) with seamless state handling, Firebase Auth integration, and built-in Demo Role Switcher for testing all 22 personas without friction.
- [x] Visual Registration Wizard:
  - Step 1: Role Selection (Visual grid of all 22 roles with Hindi/English titles, descriptions, and icon badges).
  - Step 2: Personal Info (Full name, Indian mobile number, email, secure password).
  - Step 3: Location (Faridabad Sector selector, PIN code, and HTML5 GPS Capture with Geohash).
  - Step 4: Skills & Experience (Multiple skill tags, years in trade, certifications).
  - Step 5: Dual-Mode Preference (Toggle: "I want to work and also hire other workers").
- [x] Login Modal / Screen with tabs for Mobile OTP and Email/Password.
- [x] User Profile & Dashboard:
  - Header with Dual-Mode switcher (Worker Mode ⇄ Customer Mode).
  - Editable personal details, bio, experience, address, and profile photo.
  - Skills and certifications manager.
  - Account privacy and deletion controls.
- [x] Responsive layout with accessible touch targets, high contrast, and Hindi-first typography.

### Native Android Application (`android/`)
- [x] Android Studio standard project structure with Kotlin and Gradle.
- [x] Material Design 3 theme with XML layouts.
- [x] Jetpack Architecture: ViewModel, Repository pattern, Coroutines, StateFlow.
- [x] Activities & Layouts:
  - `LoginActivity` (`activity_login.xml`) with Mobile/Email login, Language toggle.
  - `RegisterActivity` (`activity_register.xml`) with multi-step registration flow.
  - `ProfileActivity` (`activity_profile.xml`) with Dual-Mode toggle and skill chips.
  - `RoleSelectionAdapter` with `item_role_card.xml`.
- [x] Localization:
  - `res/values/strings.xml` (Full English dictionary)
  - `res/values-hi/strings.xml` (Full Hindi dictionary)
- [x] Manifest configuration with runtime permissions for Location, Camera, and Notifications.

---

## 2. Testing & Verification Plan

1. **Unit Testing (`tests/`)**:
   - Validation of all 22 roles, category classifications, and bilingual translations.
   - Indian mobile number validator test suite (`+919876543210`, `9876543210`, invalid formats).
   - Faridabad PIN code and coordinates validation.
   - Geohash encode/decode test suite.
2. **Web Application Test**:
   - Build compilation (`npm run build`).
   - Registration flow completion for Worker and Customer.
   - Dual-mode switching test.
   - Language toggling test across all screens.
3. **Android Application Verification**:
   - Layout syntax validation.
   - Resource key matching between English and Hindi.

