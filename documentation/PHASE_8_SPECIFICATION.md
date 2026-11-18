# SMART KAAM (स्मार्ट काम) - PHASE 8 SPECIFICATION
**Super Admin Dashboard, Worker KYC Verification, Fraud Detection, Disputes & Complaints**  
*Aligned with Sections 5 & 18 of Master Business & Technical Specification*

---

## 1. Executive Mission & Security Architecture (Section 18)
As SMART KAAM scales from Faridabad to Delhi NCR and Pan-India, maintaining platform trust, quality of workmanship, and financial transparency is vital. Phase 8 provides the **Super Admin Master Control Center** for:
1. **Physical & Digital Worker KYC Verification**:
   - Verification of Aadhaar, Voter ID, Trade Certificate, or physical site inspection.
   - Approval grants the coveted **Verified Blue Tick Badge (सत्यापित)** on profile and boosts search ranking.
2. **Automated Fraud Detection Engine**:
   - Rules-based monitoring for rate tampering (e.g. mason rates below ₹250 or above ₹5,000/day).
   - Duplicate accounts / phone number reuse detection.
   - High dispute frequency flagging.
3. **Dispute & Grievance Redressal**:
   - Legal and amicable mediation of customer-worker disagreements under Indian construction service standards.
   - Full audit trail of complaints, evidence photos, mediator notes, and resolution status.
4. **User Lifecycle & Account Suspension**:
   - Instant suspension or permanent ban of bad actors.
5. **Multi-City Scaling Management**:
   - Managing launch hubs (Faridabad) and activating new cities (Gurugram, Noida, Delhi, Palwal) without code changes.

---

## 2. Core Entities & Lifecycle States

### A. Verification Request Lifecycle
`PENDING` ➔ Review Document & Photo ➔ `APPROVED` (Blue Tick Granted) OR `REJECTED` (Feedback Provided)

### B. Dispute Ticket Lifecycle
`OPEN` ➔ Assigned to Mediator ➔ `UNDER_REVIEW` ➔ `RESOLVED` (Mutually Agreed) OR `DISMISSED` (Unfounded)

### C. Fraud Alert Severity Levels
- **CRITICAL**: Immediate account freeze (e.g. repeated payment fraud or multiple serious complaints).
- **HIGH**: Rate tampering or duplicate phone numbers (flagged for admin review).
- **MEDIUM**: Unusually fast bidding or unverified documents.
- **LOW**: Minor profile inconsistencies.

---

## 3. Launch City & Geographic Coverage
- **Launch Hub**: **Faridabad, Haryana** (NIT 1-5, Ballabgarh, Old Faridabad, Neharpar, Sectors 1-89).
- **Expansion Cities (Pre-Configured)**:
  - Gurugram, Haryana (DLF, Cyber City, Sector 1-115)
  - Noida / Greater Noida, UP
  - South & East Delhi, NCT
  - Palwal & Sonipat, Haryana

