# Cornea OS — Testing Strategy

## Automated Tests (Vitest)
Run with: `npm test`
- Currency formatting & exact math calculations
- Internal SKU & Code 128 barcode generation uniqueness
- CSV formula injection sanitization
- Stock movement & non-negative stock validation
- Contact lens expiry detection
- Optical order balance & payment calculations
- OD/OS prescription Zod validation

## End-to-End Acceptance Flow
1. Create a spectacle frame variant (`CS-FRM-000001`).
2. Generate and preview its Code 128 barcode in Barcode Studio.
3. Scan/lookup the barcode in POS or Scanner modal.
4. Register a customer and record their supplied OD/OS prescription.
5. Create an Optical Order selecting the frame, lenses, prescription, and an advance payment.
6. Confirm stock is reserved and remaining balance is calculated accurately.
7. Transition order through laboratory → assembly → ready for collection → delivered.
8. Collect remaining balance payment and verify final stock, revenue, and payment totals on Overview.
9. Export business backup JSON and verify valid structure.

## Responsive Testing
Verify layout at `320px` (compact Android), `390px` (phone), `768px` (tablet), `1024px` (laptop), and `1440px` (desktop).
