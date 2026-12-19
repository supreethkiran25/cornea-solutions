# Cornea OS — Pilot Launch Checklist

**Store:** Cornea Solutions, Saraswathipuram, Mysuru  
**Status:** Ready for Supabase Project Connection & Hardware Pilot

---

## 1. Backend & Security Setup (Action Required)
- [ ] Create dedicated Supabase project (free or commercial tier).
- [ ] Copy `.env.example` → `.env` and populate `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
- [ ] Never add `SUPABASE_SERVICE_ROLE_KEY` to frontend `.env`.
- [ ] Run `supabase/migrations/0001_initial_schema.sql` in SQL Editor.
- [ ] Run `supabase/migrations/0002_atomic_transactions_and_closing.sql` in SQL Editor.
- [ ] Create private Storage buckets: `prescriptions`, `receipts`, `products`.
- [ ] Enable Email/Password Auth and TOTP MFA for Mr. Ravichandra's Owner account.

## 2. Software Verification Status
- [x] `npm run typecheck` — **PASS** (0 strict TypeScript errors)
- [x] `npm test` — **PASS** (10/10 unit & integrity tests passing)
- [x] `npm run build` — **PASS** (production bundle built cleanly)
- [x] Atomic PostgreSQL RPCs authored (`commit_sale`, `adjust_stock`) in migration `0002`.
- [x] Daily Closing table & RLS authored in migration `0002`.
- [x] Frontend RPC wrappers ready in `src/lib/supabaseRepo.ts`.
- [ ] Live Supabase Auth & RLS integration test (blocked on `.env` credentials).
- [ ] Concurrent checkout test on live Postgres (blocked on `.env` credentials).

## 3. Physical Hardware Verification (Pending Store Devices)
- [ ] Android smartphone rear-camera barcode scan (Code 128).
- [ ] iPhone Safari rear-camera barcode scan.
- [ ] USB/Bluetooth keyboard-wedge barcode scanner lookup in POS.
- [ ] Thermal label printer (`50×25mm` / `40×20mm`) quiet-zone scan test.
- [ ] A4 adhesive label sheet print alignment test.

## 4. One-Page Employee Training Guide
1. **Morning Open:** Open Cornea OS on the store phone/tablet. Confirm **Live** mode is active (not Demo).
2. **Add New Frame:** Go to **Inventory → Add Product**. Leave SKU blank to auto-generate `CS-FRM-XXXXXX`.
3. **Print Label:** Go to **Barcode Studio**, select the new frame, and tap **Print Labels**.
4. **Sell Item:** Tap **Scan** (bottom center on mobile) or open **Point of Sale**. Scan/tap item → select Customer → select Cash/UPI/Card → **Complete Sale**.
5. **Optical Order:** Go to **Customers** → add customer → **Prescriptions** → record supplied OD/OS values → **Optical Orders → New Order** (reserves 1 frame and records advance).
6. **Delivery:** When ready, update order status to **Ready**, notify customer via WhatsApp button, then click **Collect & Deliver** when they pay the balance.
7. **End of Day:** Go to **Daily Closing**, enter opening drawer cash and actual counted cash, review variance, and tap **Close Business Day**.

## 5. Remaining Blockers Before Live Customer Data
1. Real Supabase project credentials in `.env`.
2. CA-verified GSTIN & tax rate configuration in **Settings**.
3. Physical barcode scanner and label printer verification.
