# SMART KAAM – Phase 3 Specification & Architecture

**Phase 3 Focus**: Jobs, Applications, Smart Cost Calculator, Rate Comparison and Quotations.

---

## 1. Objectives & Deliverables

1. **Smart Cost Calculator (Labour & Construction Wage Estimator)**:
   - Interactive estimation before hiring.
   - Supports 5 calculation models:
     - **Daily Wage**: $\text{Daily Rate} \times \text{Workers} \times \text{Days}$
     - **Hourly Rate**: $\text{Hourly Rate} \times \text{Workers} \times \text{Hours}$
     - **Square Foot Rate**: $\text{Rate} \times \text{Total Area (Sq Ft)}$
     - **Per Piece / Item**: $\text{Rate} \times \text{Number of Pieces}$
     - **Fixed Project Contract**: Agreed contract amount
   - Multi-worker and multi-trade itemized breakdowns.
   - Non-binding legal disclosure: *"Estimate is indicative and actual quantities and costs may vary after site inspection."*
   - One-click feature: **Convert Estimate into a Live Job Requirement**.

2. **Job Posting & Worker Applications**:
   - Customers post requirements with title, description, trade category, required skills, Faridabad sector/locality, duration, workers needed, budget type, and expected start date.
   - Workers browse nearby jobs within their service radius.
   - Workers submit bids with proposed rate, rate unit, estimated days, and cover note.
   - Customer dashboard to review applicant bids, ratings, experience, and distance.

3. **Multiple Quotation System & Comparison Engine**:
   - Customers invite multiple workers/contractors to quote on a project.
   - Itemized quotation structure:
     - Quotation Number
     - Worker details, rating, distance
     - Labour charges & Material charges breakdown
     - Estimated duration
     - Additional/equipment charges & Total amount
     - Validity date & terms
   - **Side-by-Side Comparison Matrix** (up to 5 quotations):
     - Compares Total Price, Labour split, Material split, Experience, Distance, and Duration.
   - Single-winner award logic: Accepting one quotation closes competing bids for that work.
   - Options to Accept, Reject, or Request Revision.

4. **Multi-Platform Native Android consistency**:
   - Native Android `CostCalculatorActivity`, `JobsBoardActivity`, and `QuotationCompareActivity`.
   - Material Design 3 layouts and full bilingual strings in English and Hindi.

---

## 2. Test & Verification Plan

- Unit test for all 5 calculation models (Daily, Hourly, Sq Ft, Piece, Combined).
- Unit test for Job Posting, worker bidding, and application lifecycle.
- Unit test for quotation itemization, comparison sorting, and single-award constraint.
- Production build validation (`npm run build`) and test execution (`npm test`).

