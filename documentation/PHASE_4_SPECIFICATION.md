# SMART KAAM (स्मार्ट काम) – Phase 4 Specification
**Module**: Complete BOQ, Home Construction & Renovation Estimator, and Material Marketplace
**Sections**: Section 8 (BOQ & Construction Estimation) & Section 9 (Material Marketplace)
**Launch Geography**: Faridabad, Haryana, India (NIT 1-5, Ballabgarh, Sectors 1-89, Neharpar, Greater Faridabad)
**Business Model**: 100% direct customer-to-supplier/worker payment, 0% platform commission, direct call & WhatsApp RFQs.

---

## 1. Section 8: Home Construction & Renovation Estimator Architecture

### A. Supported Project Types
1. New House Construction (Full G+1 / G+2 Turnkey or Labour Rate)
2. House Renovation (Complete overhaul)
3. Room Renovation
4. Bathroom Renovation
5. Kitchen Renovation
6. Flooring (Vitrified Tiles, Marble, Granite, PVC)
7. Painting (Interior Emulsion, Exterior Weatherproof, Putty + Primer)
8. Waterproofing (Terrace, Basement, Sunken Slab)
9. Electrical Work (Concealed conduit, wiring, switchboards)
10. Plumbing (CPVC/UPVC piping, sanitary fixtures, drainage)
11. False Ceiling (Gypsum board, Grid, POP punning)
12. Boundary Wall Construction (Brickwork, RCC columns, coping)
13. Exterior Work & Elevation
14. Custom / Other Projects

### B. Area & Measurement Engine
- **Input Parameters**:
  - Length ($L$), Width ($W$), Height ($H$) in Feet or Meters
  - Number of Rooms & Number of Floors
  - Built-up / Plot Area: $L \times W$
  - Wall Area: $2 \times (L + W) \times H$ (minus standard door/window deductions ~15%)
  - Ceiling Area: $L \times W$
- **Automatic Multi-Unit Conversions**:
  - $1 \text{ sq meter} = 10.7639 \text{ sq feet}$
  - $1 \text{ cubic meter} = 35.3147 \text{ cubic feet}$
  - $1 \text{ running meter} = 3.28084 \text{ running feet}$

### C. Standard Indian Construction Thumb-Rule Estimation Formulas
*Note: Configurable standard CPWD / Indian construction norms, clearly labeled as non-binding estimates.*

1. **New Residential Construction (per Sq Ft Built-up Area)**:
   - **Cement**: ~0.40 to 0.45 bags per sq ft
   - **Steel (Fe 500 / 550 TMT)**: ~3.5 to 4.2 kg per sq ft
   - **Sand (Coarse/River/M-Sand)**: ~1.8 to 2.2 cu ft per sq ft
   - **Aggregate (Rori 10mm/20mm)**: ~1.3 to 1.5 cu ft per sq ft
   - **Red Clay Bricks / AAC Blocks**: ~18 to 22 bricks per sq ft built-up area
2. **Brick Masonry Wall (9" thick)**:
   - ~13.5 red clay bricks per cu ft of masonry
   - Mortar 1:6 ratio: ~1.25 bags cement & ~7.5 cu ft sand per 100 cu ft masonry
3. **Plaster Work (12mm to 15mm, 1:4 / 1:6)**:
   - ~1.1 bags cement & ~6 cu ft fine sand per 100 sq ft wall plaster
4. **Tile Fitting**:
   - Area in sq ft + **editable wastage** (standard 8% to 10%)
   - Cement mortar/adhesive: ~1.2 kg per sq ft or ~0.25 bag cement per 10 sq ft
5. **Interior/Exterior Painting**:
   - Wall Putty (2 coats): ~1 kg per 10 to 12 sq ft
   - Primer (1 coat): ~1 litre per 120 to 140 sq ft
   - Acrylic Emulsion (2 coats): ~1 litre per 60 to 75 sq ft

### D. Complete BOQ Cost Rollup Structure
$$\text{Total Project Estimate} = \text{Material Cost} + \text{Labour Cost} + \text{Equipment / Scaffolding} + \text{Transportation} + \text{Contingency (5-10\%)} + \text{Taxes (Optional 18\% GST)}$$
- Professional Export: CSV / Excel and formatted printable summary.
- 1-Click Convert to Job Posting: Converts BOQ directly into an active marketplace requirement.

---

## 2. Section 9: Material Marketplace Architecture

### A. Material Categories & Brands in Faridabad
1. **Cement**: UltraTech, ACC, Ambuja, Shree Cement, Bangur (OPC 53, PPC, Weather Plus).
2. **Steel TMT Bars**: Tata Tiscon, Jindal Panther, Kamdhenu, SAIL (Fe 550D, 8mm, 10mm, 12mm, 16mm, 20mm, 25mm).
3. **Bricks & Blocks**: Faridabad kiln red clay bricks (No. 1 quality), AAC light-weight blocks, fly-ash bricks.
4. **Sand & Aggregates**: Yamuna river sand, coarse sand, crushed stone aggregate (Rori 10mm & 20mm), stone dust.
5. **Tiles & Marbles**: Kajaria, Somany, Nitco, vitrified floor tiles (2x2, 2x4), ceramic wall tiles, Makrana/Rajsamand marble, Black Granite.
6. **Paints & Wall Care**: Asian Paints (Apex, Royale, Tractor), Berger, Nerolac, Birla White Wall Care putty.
7. **Adhesives & Chemicals**: Roff, Dr. Fixit waterproofing, Fevicol, Fosroc.
8. **Plumbing & Pipes**: Astral, Supreme, Ashirvad (CPVC, UPVC, SWR fittings).
9. **Electrical Conduit & Wires**: Polycab, Havells, Finolex.
10. **Hardware & Wood**: Plywood (Century, Greenply), flush doors, hardware fittings.

### B. Supplier Profile & Product Schema
- Supplier Name, Owner Name, Contact Phone, WhatsApp number
- Faridabad Warehouse / Store Location (Sector, Mandi, PIN code)
- Products Catalog: Photo, Unit of sale (per bag, per metric ton, per piece, per sq ft, per truck CFT)
- Minimum Order Quantity (MOQ), Delivery Radius (km), Delivery charges per trip
- Direct Call & WhatsApp Enquiry with pre-filled BOM / requirement list
- 100% direct payment: Platform does not collect payment or hold supplier funds.

