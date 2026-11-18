# SMART KAAM (स्मार्ट काम) – Phase 6 Specification
**Module**: Daily Attendance, Wage Management (Khaata / Haziri), Advance Tracking & Direct Payment Ledger
**Sections**: Section 14 (Attendance & Wage Management) & Section 15 (Direct Payment Records & Financial Ledger)
**Launch Geography**: Faridabad, Haryana, India (NIT 1-5, Ballabgarh, Sectors 1-89, Neharpar)
**Payment Model**: 100% Direct Settlement between Customer and Worker (Cash / Direct UPI), 0% platform fee, non-escrow financial transparency.

---

## 1. Section 14: Daily Attendance & Wage Management (Khaata / Haziri)

### A. Attendance Status & Wage Rules
1. **Full Day (Present - P)**:
   - Worker present for standard 8-hour shift (9:00 AM – 5:00 PM).
   - Credited: $1.0 \times \text{Daily Wage Rate}$.
2. **Half Day (HD)**:
   - Worker present for 4 hours (morning or post-lunch shift).
   - Credited: $0.5 \times \text{Daily Wage Rate}$.
3. **Absent (A)**:
   - Worker not present on site.
   - Credited: ₹0.
4. **Overtime (OT)**:
   - Additional hours worked beyond 5:00 PM.
   - Credited: $\text{OT Hours} \times \text{Agreed Overtime Hourly Rate}$ (standard ₹120 to ₹160/hr in Faridabad).

### B. Worker Khata / Ledger Math
$$\text{Total Work Days} = \text{Full Days} + (0.5 \times \text{Half Days})$$
$$\text{Total Wages Earned} = (\text{Total Work Days} \times \text{Daily Rate}) + (\text{Overtime Hours} \times \text{OT Rate})$$
$$\text{Net Balance Payable} = \text{Total Wages Earned} - \text{Total Advance (Peshgi) Paid}$$

### C. Advance (Peshgi / Udhaar) Tracking
- Customers and contractors frequently advance cash for worker daily expenses, food, or emergency travel.
- Each advance record logs: Date, Amount (₹), Recipient Worker, Payment Mode (Cash / Direct UPI), and Notes.
- Automatically deducted from the worker's net payable balance.

---

## 2. Section 15: Direct Payment Records & Financial Ledger

### A. Non-Escrow Direct Payment Philosophy
- SMART KAAM does not hold funds in escrow or charge commission on worker wages.
- All payments occur directly between customer and worker/contractor:
  - **Cash on Site**: Physical cash handover acknowledged with digital receipt.
  - **Direct UPI**: Instant transfer to worker's personal UPI ID / Phone number (Google Pay, PhonePe, Paytm, BHIM) with transaction UTR reference.
  - **Bank Transfer**: IMPS / NEFT for larger contractor milestones.

### B. Official Receipt & Expense Ledger
- Generates official downloadable/printable receipt (`SK-RCP-2026-XXXX`).
- Project expense rollup:
  - Total Labour Wages Paid
  - Total Advance Paid
  - Total Material Purchases Paid
  - Total Equipment / Scaffolding Paid
  - Grand Total Site Expenditure
- Exportable as formatted CSV / Excel statement for tax, GST, or client billing.

