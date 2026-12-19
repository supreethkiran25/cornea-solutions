# Cornea OS — Product Specification

## 1. Business Profile
- **Business Name:** Cornea Solutions
- **Kannada Name:** ಕಾರ್ನಿಯಾ ಸೊಲ್ಯೂಷನ್ಸ್
- **Owner:** Mr. Ravichandra
- **Type:** Optical Retail Store
- **Address:** CH-42, 5th Main, 6th Cross Road, Saraswathipuram, Mysuru, Karnataka 570009
- **Plus Code:** `7JXJ+XM Mysuru`
- **Google Rating (client-supplied):** 4.9 / 5 (30 reviews)

> Sensitive business details (phone number, GSTIN, supplier accounts, official logo, live inventory) are intentionally **not hard-coded**. They are configured by the owner during Onboarding or in Settings.

## 2. Offerings
- Prescription spectacles
- Branded & affordable spectacle frames
- Prescription lenses (Single-vision, Bifocal, Progressive, Reading, Photochromic, Polarized, Sunglass)
- Sunglasses & polarized sunglasses
- Contact lenses (batch & expiry tracked)
- Eyewear accessories

## 3. Core Product Principles
1. **Mobile-first & budget Android ready** — fast initial load, large touch targets, minimal JS overhead.
2. **Scan-to-cart in seconds** — camera, USB/Bluetooth wedge, and manual barcode lookup.
3. **Zero fake metrics** — dashboard KPIs are computed from real persisted records. Production starts empty; an explicit **Demo Mode** lets the owner explore fictional data without mixing it with live records.
4. **Atomic operations** — sales, payments, stock deductions, and reservations update together without negative stock or duplicate invoices.
5. **Privacy & safety** — prescription records are access-restricted; no medical diagnoses or automatic lens recommendations are generated.

## 4. Navigation Structure
- **Desktop Sidebar:** Overview, Point of Sale, Inventory, Barcode Studio, Optical Orders, Customers, Prescriptions, Suppliers, Purchases, Expenses, Reports, Settings.
- **Mobile Bottom Navigation:** Home, Inventory, **Scan** (central FAB), Orders, More.
