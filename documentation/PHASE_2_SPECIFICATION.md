# SMART KAAM – Phase 2 Specification & Architecture

**Phase 2 Focus**: Dynamic Categories, Multiple Skills, Individual Rates, GPS and Worker Search.

---

## 1. Objectives & Deliverables

1. **Dynamic Category & Skill Management (No-Code Admin Engine)**:
   - Super Admin can create new categories, subcategories, skills, and rate units dynamically.
   - Updates propagate in real time to registration, worker profile editing, worker search, and calculator modules without redeploying code.
   - Support for custom suggested rate brackets (Min - Max) and default measurement units.

2. **Multiple Skills & Granular Rate Management**:
   - A single worker can hold multiple skills (e.g. Mason, Plasterer, Tile Fitter, Painter).
   - Each skill has its own independent rate structure:
     - Standard Rate (e.g. ₹900)
     - Minimum Rate (e.g. ₹800)
     - Rate Unit (Per Day, Per Hour, Per Sq Ft, Per Running Ft, Per Piece, Per Room, Per Visit, Per Project)
     - Negotiable vs Fixed flag
     - "Rate on Request" option
     - Experience specific to that skill
     - Active availability toggle

3. **Location-Based GPS Marketplace Search**:
   - Precise nearby worker discovery within 1 KM, 5 KM, 10 KM, 20 KM, and 50 KM.
   - GPS coordinate calculation via Haversine formula and Geohash indexing.
   - Faridabad sector selection, locality search, and PIN code filter.
   - Filter by Profession, Skill, Maximum Rate, Minimum Experience, Minimum Rating, and Availability.
   - Dual representation: **List View** and **Interactive Visual Map View**.
   - Privacy enforcement: Exact residential address remains strictly hidden.

4. **Multi-Platform Consistency**:
   - React TypeScript Web Application with real-time reactive filters and visual map.
   - Genuine Native Android Application with Kotlin, RecyclerView, ChipGroup radius filters, and XML Material layouts.
   - Shared data contracts in `shared/` ensuring identical behavior.

---

## 2. Test & Verification Plan

- Unit test for dynamic category addition and runtime discovery.
- Unit test for worker multi-skill rate calculations and rate-unit validations.
- Unit test for GPS distance bounding and filtering across 1km, 5km, 10km, 20km, 50km radius.
- Production build validation for Web (`npm run build`) and unit tests (`npm test`).

