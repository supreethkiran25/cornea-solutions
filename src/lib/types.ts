export type UserRole = 'owner' | 'manager' | 'sales' | 'inventory' | 'accountant';

export type WorkspaceMode = 'live' | 'demo';

export type ProductCategory =
  | 'Spectacle frames'
  | 'Sunglasses'
  | 'Prescription lenses'
  | 'Contact lenses'
  | 'Reading glasses'
  | 'Eyewear accessories';

export type FrameType = 'Full rim' | 'Half rim' | 'Rimless' | 'N/A';

export type FrameShape =
  | 'Round'
  | 'Rectangle'
  | 'Square'
  | 'Aviator'
  | 'Cat-eye'
  | 'Wayfarer'
  | 'Other'
  | 'N/A';

export type PaymentMethod =
  | 'cash'
  | 'upi'
  | 'debit_card'
  | 'credit_card'
  | 'bank_transfer';

export type OrderStatus =
  | 'draft'
  | 'confirmed'
  | 'awaiting_lenses'
  | 'sent_to_lab'
  | 'lens_received'
  | 'assembly'
  | 'quality_check'
  | 'ready'
  | 'delivered'
  | 'cancelled';

export type MovementType =
  | 'opening_stock'
  | 'purchase_receipt'
  | 'sale'
  | 'sales_return'
  | 'purchase_return'
  | 'reservation'
  | 'reservation_release'
  | 'damaged'
  | 'adjustment';

export interface StoreSettings {
  businessName: string;
  kannadaName: string;
  ownerName: string;
  address: string;
  plusCode: string;
  phone: string;
  email: string;
  gstin: string;
  invoicePrefix: string;
  nextInvoiceNumber: number;
  orderPrefix: string;
  nextOrderNumber: number;
  taxEnabled: boolean;
  defaultTaxRate: number;
  barcodeLabelSize: '50x25' | '40x20' | 'A4-sheet';
  onboardingCompleted: boolean;
  googleRatingNote: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  brand: string;
  modelNumber: string;
  category: ProductCategory;
  frameType: FrameType;
  frameShape: FrameShape;
  frameMaterial: string;
  colour: string;
  lensWidth?: number;
  bridgeWidth?: number;
  templeLength?: number;
  supplierId?: string;
  purchasePrice: number;
  mrp: number;
  sellingPrice: number;
  stockQty: number;
  reservedQty: number;
  reorderLevel: number;
  rackLocation: string;
  warrantyMonths: number;
  isCustomOrder?: boolean;
  batchNumber?: string;
  expiryDate?: string; // ISO date YYYY-MM-DD for contact lenses
  baseCurve?: string;
  diameter?: string;
  power?: string;
  createdAt: string;
}

export interface InventoryMovement {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  type: MovementType;
  previousQty: number;
  changeQty: number;
  newQty: number;
  reason: string;
  actor: string;
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  notes: string;
  marketingConsent: boolean;
  outstandingBalance: number;
  createdAt: string;
}

export interface Prescription {
  id: string;
  customerId: string;
  customerName: string;
  rxDate: string;
  odSph: string;
  odCyl: string;
  odAxis: string;
  odAdd: string;
  osSph: string;
  osCyl: string;
  osAxis: string;
  osAdd: string;
  pd: string;
  fittingHeight: string;
  prescriber: string;
  notes: string;
  isSnapshot?: boolean;
  createdAt: string;
}

export interface SaleItem {
  productId?: string;
  description: string;
  sku?: string;
  qty: number;
  unitPrice: number;
  unitCost: number;
  lineTotal: number;
}

export interface PaymentEntry {
  method: PaymentMethod;
  amount: number;
  reference?: string;
}

export interface Sale {
  id: string;
  invoiceNumber: string;
  customerId?: string;
  customerName: string;
  items: SaleItem[];
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
  payments: PaymentEntry[];
  paidAmount: number;
  balanceAmount: number;
  status: 'completed' | 'partial' | 'returned';
  createdBy: string;
  createdAt: string;
}

export interface OpticalOrder {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  frameProductId?: string;
  frameName: string;
  lensDescription: string;
  prescriptionId?: string;
  labId?: string;
  labName?: string;
  status: OrderStatus;
  totalAmount: number;
  advancePaid: number;
  balanceAmount: number;
  expectedDeliveryDate: string;
  instructions: string;
  statusHistory: { status: OrderStatus; note: string; at: string; actor: string }[];
  createdBy: string;
  createdAt: string;
}

export interface Supplier {
  id: string;
  name: string;
  type: 'supplier' | 'laboratory' | 'both';
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  gstin: string;
  paymentTerms: string;
  balanceDue: number;
  createdAt: string;
}

export interface PurchaseRecord {
  id: string;
  poNumber: string;
  supplierId: string;
  supplierName: string;
  productId: string;
  productName: string;
  qtyOrdered: number;
  qtyReceived: number;
  unitCost: number;
  totalCost: number;
  paidAmount: number;
  status: 'ordered' | 'partial' | 'received';
  createdAt: string;
}

export interface Expense {
  id: string;
  category:
    | 'Rent'
    | 'Electricity'
    | 'Salaries'
    | 'Packaging'
    | 'Transportation'
    | 'Laboratory'
    | 'Marketing'
    | 'Maintenance'
    | 'Miscellaneous';
  amount: number;
  method: PaymentMethod;
  expenseDate: string;
  notes: string;
  createdBy: string;
  createdAt: string;
}

export interface ServiceRequest {
  id: string;
  requestNumber: string;
  customerName: string;
  type:
    | 'Frame exchange'
    | 'Lens replacement'
    | 'Warranty claim'
    | 'Frame repair'
    | 'Nose pad replacement'
    | 'Adjustment';
  productDescription: string;
  issue: string;
  charges: number;
  status: 'open' | 'in_progress' | 'completed';
  createdAt: string;
}

export interface WorkspaceState {
  settings: StoreSettings;
  products: Product[];
  movements: InventoryMovement[];
  customers: Customer[];
  prescriptions: Prescription[];
  sales: Sale[];
  orders: OpticalOrder[];
  suppliers: Supplier[];
  purchases: PurchaseRecord[];
  expenses: Expense[];
  serviceRequests: ServiceRequest[];
  skuCounters: Record<string, number>;
}
