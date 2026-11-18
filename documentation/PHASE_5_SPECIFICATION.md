# SMART KAAM (स्मार्ट काम) – Phase 5 Specification
**Module**: Real-Time In-App Chat, Digital Work Agreements, Milestone Tracking & Project Management
**Sections**: Section 10 (In-App Chat & Push Notifications), Section 12 (Work Agreements), Section 13 (Project Management)
**Launch Geography**: Faridabad, Haryana, India (NIT 1-5, Ballabgarh, Sectors 1-89, Neharpar)
**Payment Policy**: Direct settlement between customer and worker, 0% platform fee, milestone payment records.

---

## 1. Section 10: In-App Chat & Notifications Architecture

### A. Real-Time Chat Engine
- **Conversations**: 1-on-1 thread between Customer and Worker / Contractor / Supplier.
- **Message Types**:
  - `TEXT`: Normal chat text with safety filtering.
  - `IMAGE`: Site inspection photos, measurement sketches, material receipts.
  - `LOCATION`: GPS pin of job site in Faridabad.
  - `DOCUMENT`: PDF Quotation, BOQ sheet, or Work Agreement copy.
- **Metadata**:
  - Double tick status (`SENT`, `DELIVERED`, `READ`).
  - Timestamp in Indian Standard Time (IST).
  - Linked `jobId` or `agreementId` for context.
- **Direct Calling**: Click-to-call button with masked or verified mobile numbers.

### B. Push Notifications via Firebase Cloud Messaging (FCM)
- Instant alerts triggered on:
  - `NEW_BID`: Worker placed a bid on customer's job.
  - `BID_ACCEPTED`: Customer accepted worker's proposal.
  - `NEW_MESSAGE`: Incoming chat message.
  - `AGREEMENT_READY`: Formal work agreement drafted and awaiting signature.
  - `MILESTONE_COMPLETED`: Worker submitted daily progress / milestone for verification.

---

## 2. Section 12: Digital Work Agreements Architecture

### A. Agreement Structure
- **Parties**: Customer Name & Phone, Worker/Contractor Name & Trade Role.
- **Site Location**: Faridabad Sector, Ward, Locality, PIN Code.
- **Scope of Work**: Detailed description of trades (Masonry, Plaster, Tiling, RCC, Painting).
- **Financial Terms**:
  - Total Contract Value (₹).
  - Payment Mechanism: 100% direct payment via Cash or UPI in agreed installments/milestones. Zero platform commission.
- **Operational Terms**:
  - Daily Working Shift: 9:00 AM to 5:00 PM (8 hours, including 1 hour lunch).
  - Overtime Rate: Agreed ₹ per additional hour.
  - Material Responsibility: Whether raw materials (cement, sand, bricks) are supplied by Customer or Contractor.
  - Site Infrastructure: Water & electricity provision by customer.
- **Dual Digital Signature**:
  - Customer signs digitally / accepts via OTP.
  - Worker signs digitally / accepts via OTP.
  - Agreement status moves from `DRAFT` $\rightarrow$ `PENDING_SIGNATURE` $\rightarrow$ `SIGNED` $\rightarrow$ `ACTIVE` $\rightarrow$ `COMPLETED`.
  - Printable and exportable as official PDF legal copy.

---

## 3. Section 13: Project Management & Milestone Tracking Architecture

### A. Project Milestones
- Break projects into verifiable sequential stages:
  - Stage 1: Site Layout, Foundation & Earthwork.
  - Stage 2: Plinth Beam & Superstructure Brickwork.
  - Stage 3: RCC Roof Slab Casting & Curing.
  - Stage 4: Internal/External Plaster & Concealed Piping.
  - Stage 5: Tile Laying, Painting & Final Handover.
- Each milestone has: Target Days, Allocated Direct Payment Amount, Status, and Photo Verification.

### B. Daily Site Progress Logs
- Worker/Supervisor submits daily work logs with:
  - Work completed today (e.g., "50 Rft boundary wall brickwork up to 4 ft height completed").
  - On-site worker attendance count (e.g., 2 Masons + 2 Helpers).
  - Site photos before & after work.
  - Customer review and 1-click confirmation.

