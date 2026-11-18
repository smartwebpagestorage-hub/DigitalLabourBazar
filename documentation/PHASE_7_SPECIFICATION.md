# SMART KAAM (स्मार्ट काम) - PHASE 7 SPECIFICATION
**Subscriptions, Featured Listings, Monetization Controls & Owner Financial Accounting**  
*Aligned with Sections 16 & 17 of Master Business & Technical Specification*

---

## 1. Business Strategy & Launch Rules (Section 1 & 16)
1. **Launch Phase Decision**:
   - Launch city: **Faridabad, Haryana, India**.
   - Platform launch strategy: **100% Basic Services Free**.
   - Zero forced paywalls or mandatory subscriptions for workers, contractors, or customers.
2. **Dynamic Monetization Switch**:
   - Super Admin can toggle between `FREE_LAUNCH_MODE` and `MONETIZATION_ACTIVE` via the Owner Dashboard.
   - When `FREE_LAUNCH_MODE` is active:
     - All workers and contractors get unlimited job bids.
     - Zero commission on all trades.
     - Profiles display verified status for free.
   - When `MONETIZATION_ACTIVE` is enabled:
     - Free tier has a monthly bid quota (e.g., 5 free bids/month).
     - Paid subscription tiers unlock unlimited bids, top search visibility, direct customer WhatsApp access, and verified badges.
3. **Indian Tax & Compliance (Section 17)**:
   - GST compliant calculations for Indian digital services:
     - 18% GST (9% CGST + 9% SGST for Haryana intra-state, or 18% IGST inter-state).
     - Net amount + GST = Total Amount.
     - GST invoice records generated for all revenue transactions.

---

## 2. Subscription Plans Hierarchy

| Plan Tier | Target User | Monthly (₹) | Yearly (₹) | Key Benefits |
|---|---|:---:|:---:|---|
| **Free Basic (मुफ्त)** | All Workers & Helpers | ₹0 | ₹0 | 5 Bids/month (Unlimited during launch), standard listing, direct client calls |
| **Silver Pro (सिल्वर प्रो)** | Individual Skilled Workers (Masons, Carpenters, Electricians) | ₹299 | ₹2,999 | 30 Bids/month, verified badge, priority in 5km GPS search, SMS job alerts |
| **Gold Contractor (गोल्ड ठेकेदार)** | Civil Contractors, Plumber/Painter Teams, Subcontractors | ₹799 | ₹7,999 | Unlimited bids, featured in top 3 results, direct WhatsApp contact, multi-worker crew management |
| **Platinum Business (प्लैटिनम)** | Construction Companies, Engineers, Architects, Material Dealers | ₹1,999 | ₹19,999 | Top priority nationwide, banner ads, BOQ cost estimator white-labeling, unlimited leads, dedicated account manager |

---

## 3. Platform Financial & Owner Accounting (Section 17)
1. **Revenue Streams**:
   - Premium Subscriptions (Workers, Contractors, Suppliers)
   - Featured Listings (Pay-per-day boost in Faridabad search)
   - Professional Verification Badge Fees (Physical site verification)
   - Platform Service / Commission (if enabled)
   - Banner Advertisements for local building materials
2. **Platform Expenses**:
   - Cloud Infrastructure & Hosting (Firebase, GCP, Servers)
   - SMS Gateway & OTP costs
   - Maps & Geolocation API costs
   - Local Operations, Verification agents & Marketing in Faridabad
3. **Accounting Analytics**:
   - Gross Revenue, Total Expenses, Net Profit/Loss.
   - Total GST collected (Haryana state share & central share).
   - Monthly and yearly financial statements exportable to CSV/Excel.

