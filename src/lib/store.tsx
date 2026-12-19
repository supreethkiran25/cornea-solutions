import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  Customer,
  Expense,
  MovementType,
  OpticalOrder,
  OrderStatus,
  PaymentEntry,
  Prescription,
  Product,
  PurchaseRecord,
  Sale,
  SaleItem,
  ServiceRequest,
  StoreSettings,
  Supplier,
  UserRole,
  WorkspaceMode,
  WorkspaceState,
} from './types';
import { createDemoWorkspace, createEmptyWorkspace } from './demoData';
import { readWorkspaceFromDb, requestPersistentStorage, writeWorkspaceToDb } from './db';
import { genId, generateInternalSku, round2 } from './utils';

const STORAGE_KEY_LIVE = 'cornea_os_live_v1';
const STORAGE_KEY_DEMO = 'cornea_os_demo_v1';
const STORAGE_KEY_MODE = 'cornea_os_mode_v1';
const STORAGE_KEY_THEME = 'cornea_os_theme_v1';

interface StoreContextValue {
  state: WorkspaceState;
  mode: WorkspaceMode;
  role: UserRole;
  actorName: string;
  darkMode: boolean;
  setMode: (mode: WorkspaceMode) => void;
  setRole: (role: UserRole) => void;
  toggleDarkMode: () => void;
  updateSettings: (patch: Partial<StoreSettings>) => void;
  addProduct: (input: Omit<Product, 'id' | 'sku' | 'barcode' | 'reservedQty' | 'createdAt'> & { sku?: string; barcode?: string }) => Product;
  adjustStock: (productId: string, changeQty: number, type: MovementType, reason: string) => { ok: boolean; error?: string };
  addCustomer: (input: Omit<Customer, 'id' | 'outstandingBalance' | 'createdAt'>) => Customer;
  addPrescription: (input: Omit<Prescription, 'id' | 'createdAt'>) => Prescription;
  commitSale: (params: {
    customerId?: string;
    customerName: string;
    items: SaleItem[];
    discountAmount: number;
    taxAmount: number;
    payments: PaymentEntry[];
  }) => { ok: boolean; sale?: Sale; error?: string };
  createOpticalOrder: (params: {
    customerId: string;
    frameProductId?: string;
    frameName: string;
    lensDescription: string;
    prescriptionId?: string;
    labId?: string;
    totalAmount: number;
    advancePaid: number;
    expectedDeliveryDate: string;
    instructions: string;
  }) => { ok: boolean; order?: OpticalOrder; error?: string };
  transitionOrder: (orderId: string, toStatus: OrderStatus, note?: string, balancePayment?: number) => void;
  addSupplier: (input: Omit<Supplier, 'id' | 'balanceDue' | 'createdAt'>) => Supplier;
  addPurchase: (input: {
    supplierId: string;
    productId: string;
    qtyOrdered: number;
    qtyReceived: number;
    unitCost: number;
    paidAmount: number;
  }) => void;
  addExpense: (input: Omit<Expense, 'id' | 'createdBy' | 'createdAt'>) => void;
  addServiceRequest: (input: Omit<ServiceRequest, 'id' | 'requestNumber' | 'createdAt'>) => void;
  updateServiceStatus: (id: string, status: ServiceRequest['status']) => void;
  resetDemoWorkspace: () => void;
  importBackupJson: (raw: string) => { ok: boolean; error?: string };
  exportBackupJson: () => string;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function loadWorkspace(mode: WorkspaceMode): WorkspaceState {
  const key = mode === 'demo' ? STORAGE_KEY_DEMO : STORAGE_KEY_LIVE;
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as WorkspaceState;
  } catch {
    // fallback to clean init
  }
  return mode === 'demo' ? createDemoWorkspace() : createEmptyWorkspace();
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<WorkspaceMode>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_MODE);
    return saved === 'demo' ? 'demo' : 'live';
  });
  const [role, setRole] = useState<UserRole>('owner');
  const [darkMode, setDarkMode] = useState<boolean>(() => localStorage.getItem(STORAGE_KEY_THEME) === 'dark');
  const [state, setState] = useState<WorkspaceState>(() => loadWorkspace(mode));

  const actorName = state.settings.ownerName || 'Owner';

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem(STORAGE_KEY_THEME, darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    void requestPersistentStorage();
  }, []);

  useEffect(() => {
    let active = true;
    void readWorkspaceFromDb(mode).then((dbState) => {
      if (active && dbState) {
        setState(dbState);
      }
    });
    return () => {
      active = false;
    };
  }, [mode]);

  useEffect(() => {
    void writeWorkspaceToDb(mode, state);
    const key = mode === 'demo' ? STORAGE_KEY_DEMO : STORAGE_KEY_LIVE;
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      // storage full or restricted
    }
  }, [state, mode]);

  const setMode = useCallback((next: WorkspaceMode) => {
    localStorage.setItem(STORAGE_KEY_MODE, next);
    setModeState(next);
    setState(loadWorkspace(next));
  }, []);

  const toggleDarkMode = useCallback(() => setDarkMode((d) => !d), []);

  const updateSettings = useCallback((patch: Partial<StoreSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const addProduct: StoreContextValue['addProduct'] = useCallback(
    (input) => {
      let created!: Product;
      setState((prev) => {
        const nextCount = (prev.skuCounters[input.category] ?? 0) + 1;
        const autoSku = generateInternalSku(input.category, nextCount);
        const sku = input.sku?.trim() || autoSku;
        const barcode = input.barcode?.trim() || sku;
        created = {
          ...input,
          id: genId('prd'),
          sku,
          barcode,
          reservedQty: 0,
          createdAt: new Date().toISOString(),
        };
        const movement =
          created.stockQty > 0
            ? [
                {
                  id: genId('mov'),
                  productId: created.id,
                  productName: created.name,
                  sku: created.sku,
                  type: 'opening_stock' as MovementType,
                  previousQty: 0,
                  changeQty: created.stockQty,
                  newQty: created.stockQty,
                  reason: 'Initial product entry',
                  actor: actorName,
                  createdAt: created.createdAt,
                },
              ]
            : [];
        return {
          ...prev,
          products: [created, ...prev.products],
          movements: [...movement, ...prev.movements],
          skuCounters: { ...prev.skuCounters, [input.category]: nextCount },
        };
      });
      return created;
    },
    [actorName]
  );

  const adjustStock: StoreContextValue['adjustStock'] = useCallback(
    (productId, changeQty, type, reason) => {
      const target = state.products.find((p) => p.id === productId);
      if (!target) return { ok: false, error: 'Product not found' };
      const nextQty = target.stockQty + changeQty;
      if (nextQty < 0) {
        return { ok: false, error: 'Stock cannot go negative.' };
      }
      setState((prev) => {
        const updatedProducts = prev.products.map((p) =>
          p.id === productId ? { ...p, stockQty: p.stockQty + changeQty } : p
        );
        return {
          ...prev,
          products: updatedProducts,
          movements: [
            {
              id: genId('mov'),
              productId: target.id,
              productName: target.name,
              sku: target.sku,
              type,
              previousQty: target.stockQty,
              changeQty,
              newQty: target.stockQty + changeQty,
              reason: reason || type,
              actor: actorName,
              createdAt: new Date().toISOString(),
            },
            ...prev.movements,
          ],
        };
      });
      return { ok: true };
    },
    [state.products, actorName]
  );

  const addCustomer: StoreContextValue['addCustomer'] = useCallback((input) => {
    const created: Customer = {
      ...input,
      id: genId('cus'),
      outstandingBalance: 0,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, customers: [created, ...prev.customers] }));
    return created;
  }, []);

  const addPrescription: StoreContextValue['addPrescription'] = useCallback((input) => {
    const created: Prescription = {
      ...input,
      id: genId('rx'),
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, prescriptions: [created, ...prev.prescriptions] }));
    return created;
  }, []);

  const commitSale: StoreContextValue['commitSale'] = useCallback(
    ({ customerId, customerName, items, discountAmount, taxAmount, payments }) => {
      if (items.length === 0) return { ok: false, error: 'Cart is empty.' };
      for (const item of items) {
        if (!item.productId) continue;
        const p = state.products.find((x) => x.id === item.productId);
        if (!p) continue;
        if (!p.isCustomOrder && p.stockQty < item.qty) {
          return { ok: false, error: `Insufficient stock for ${p.name} (Available: ${p.stockQty}).` };
        }
      }
      const subtotal = round2(items.reduce((s, i) => s + i.lineTotal, 0));
      const totalAmount = round2(Math.max(0, subtotal - discountAmount + taxAmount));
      const paidAmount = round2(payments.reduce((s, p) => s + p.amount, 0));
      const balanceAmount = round2(Math.max(0, totalAmount - paidAmount));
      const invNum = `${state.settings.invoicePrefix}${String(
        state.settings.nextInvoiceNumber
      ).padStart(6, '0')}`;
      const now = new Date().toISOString();

      const sale: Sale = {
        id: genId('sal'),
        invoiceNumber: invNum,
        customerId,
        customerName: customerName.trim() || 'Walk-in Customer',
        items,
        subtotal,
        discountAmount: round2(discountAmount),
        taxAmount: round2(taxAmount),
        totalAmount,
        payments,
        paidAmount,
        balanceAmount,
        status: balanceAmount > 0 ? 'partial' : 'completed',
        createdBy: actorName,
        createdAt: now,
      };

      setState((prev) => {
        const newMovements = [...prev.movements];
        const nextProducts = prev.products.map((p) => {
          const sold = items.find((i) => i.productId === p.id);
          if (!sold || p.isCustomOrder) return p;
          const prevQty = p.stockQty;
          const newQty = Math.max(0, prevQty - sold.qty);
          newMovements.unshift({
            id: genId('mov'),
            productId: p.id,
            productName: p.name,
            sku: p.sku,
            type: 'sale',
            previousQty: prevQty,
            changeQty: -sold.qty,
            newQty,
            reason: `Invoice ${invNum}`,
            actor: actorName,
            createdAt: now,
          });
          return { ...p, stockQty: newQty };
        });

        const nextCustomers =
          customerId && balanceAmount > 0
            ? prev.customers.map((c) =>
                c.id === customerId
                  ? { ...c, outstandingBalance: round2(c.outstandingBalance + balanceAmount) }
                  : c
              )
            : prev.customers;

        return {
          ...prev,
          products: nextProducts,
          movements: newMovements,
          customers: nextCustomers,
          sales: [sale, ...prev.sales],
          settings: {
            ...prev.settings,
            nextInvoiceNumber: prev.settings.nextInvoiceNumber + 1,
          },
        };
      });

      return { ok: true, sale };
    },
    [state.products, state.settings, actorName]
  );

  const createOpticalOrder: StoreContextValue['createOpticalOrder'] = useCallback(
    (params) => {
      const customer = state.customers.find((c) => c.id === params.customerId);
      if (!customer) return { ok: false, error: 'Select a valid customer.' };
      const lab = state.suppliers.find((s) => s.id === params.labId);
      const orderNum = `${state.settings.orderPrefix}${String(
        state.settings.nextOrderNumber
      ).padStart(6, '0')}`;
      const balance = round2(Math.max(0, params.totalAmount - params.advancePaid));
      const now = new Date().toISOString();

      const order: OpticalOrder = {
        id: genId('ord'),
        orderNumber: orderNum,
        customerId: customer.id,
        customerName: customer.name,
        customerPhone: customer.phone,
        frameProductId: params.frameProductId,
        frameName: params.frameName,
        lensDescription: params.lensDescription,
        prescriptionId: params.prescriptionId,
        labId: lab?.id,
        labName: lab?.name,
        status: 'confirmed',
        totalAmount: round2(params.totalAmount),
        advancePaid: round2(params.advancePaid),
        balanceAmount: balance,
        expectedDeliveryDate: params.expectedDeliveryDate,
        instructions: params.instructions,
        statusHistory: [
          {
            status: 'confirmed',
            note: `Order created (Advance ₹${params.advancePaid})`,
            at: now,
            actor: actorName,
          },
        ],
        createdBy: actorName,
        createdAt: now,
      };

      setState((prev) => {
        const nextProducts = params.frameProductId
          ? prev.products.map((p) =>
              p.id === params.frameProductId
                ? { ...p, reservedQty: p.reservedQty + 1 }
                : p
            )
          : prev.products;
        const nextCustomers = prev.customers.map((c) =>
          c.id === customer.id
            ? { ...c, outstandingBalance: round2(c.outstandingBalance + balance) }
            : c
        );
        return {
          ...prev,
          products: nextProducts,
          customers: nextCustomers,
          orders: [order, ...prev.orders],
          settings: {
            ...prev.settings,
            nextOrderNumber: prev.settings.nextOrderNumber + 1,
          },
        };
      });

      return { ok: true, order };
    },
    [state.customers, state.suppliers, state.settings, actorName]
  );

  const transitionOrder: StoreContextValue['transitionOrder'] = useCallback(
    (orderId, toStatus, note, balancePayment) => {
      const now = new Date().toISOString();
      setState((prev) => {
        const target = prev.orders.find((o) => o.id === orderId);
        if (!target) return prev;
        const pay = round2(Math.max(0, balancePayment ?? 0));
        const nextAdvance = round2(target.advancePaid + pay);
        const nextBalance = round2(Math.max(0, target.totalAmount - nextAdvance));

        const nextOrders = prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: toStatus,
                advancePaid: nextAdvance,
                balanceAmount: nextBalance,
                statusHistory: [
                  ...o.statusHistory,
                  {
                    status: toStatus,
                    note: note || `Moved to ${toStatus.replace(/_/g, ' ')}`,
                    at: now,
                    actor: actorName,
                  },
                ],
              }
            : o
        );

        let nextProducts = prev.products;
        let nextMovements = prev.movements;
        if (toStatus === 'delivered' && target.frameProductId && target.status !== 'delivered') {
          nextProducts = prev.products.map((p) => {
            if (p.id !== target.frameProductId) return p;
            const prevQty = p.stockQty;
            const newQty = Math.max(0, prevQty - 1);
            nextMovements = [
              {
                id: genId('mov'),
                productId: p.id,
                productName: p.name,
                sku: p.sku,
                type: 'sale',
                previousQty: prevQty,
                changeQty: -1,
                newQty,
                reason: `Delivered ${target.orderNumber}`,
                actor: actorName,
                createdAt: now,
              },
              ...nextMovements,
            ];
            return { ...p, stockQty: newQty, reservedQty: Math.max(0, p.reservedQty - 1) };
          });
        } else if (toStatus === 'cancelled' && target.frameProductId && target.status !== 'cancelled') {
          nextProducts = prev.products.map((p) =>
            p.id === target.frameProductId
              ? { ...p, reservedQty: Math.max(0, p.reservedQty - 1) }
              : p
          );
        }

        const nextCustomers =
          pay > 0
            ? prev.customers.map((c) =>
                c.id === target.customerId
                  ? { ...c, outstandingBalance: round2(Math.max(0, c.outstandingBalance - pay)) }
                  : c
              )
            : prev.customers;

        return {
          ...prev,
          orders: nextOrders,
          products: nextProducts,
          movements: nextMovements,
          customers: nextCustomers,
        };
      });
    },
    [actorName]
  );

  const addSupplier: StoreContextValue['addSupplier'] = useCallback((input) => {
    const created: Supplier = {
      ...input,
      id: genId('sup'),
      balanceDue: 0,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, suppliers: [created, ...prev.suppliers] }));
    return created;
  }, []);

  const addPurchase: StoreContextValue['addPurchase'] = useCallback(
    ({ supplierId, productId, qtyOrdered, qtyReceived, unitCost, paidAmount }) => {
      const sup = state.suppliers.find((s) => s.id === supplierId);
      const prd = state.products.find((p) => p.id === productId);
      if (!sup || !prd) return;
      const now = new Date().toISOString();
      const totalCost = round2(qtyReceived * unitCost);
      const due = round2(Math.max(0, totalCost - paidAmount));
      const po: PurchaseRecord = {
        id: genId('po'),
        poNumber: `PO-${Date.now().toString().slice(-6)}`,
        supplierId: sup.id,
        supplierName: sup.name,
        productId: prd.id,
        productName: prd.name,
        qtyOrdered,
        qtyReceived,
        unitCost,
        totalCost,
        paidAmount,
        status: qtyReceived >= qtyOrdered ? 'received' : qtyReceived > 0 ? 'partial' : 'ordered',
        createdAt: now,
      };
      setState((prev) => ({
        ...prev,
        purchases: [po, ...prev.purchases],
        suppliers: prev.suppliers.map((s) =>
          s.id === sup.id ? { ...s, balanceDue: round2(s.balanceDue + due) } : s
        ),
        products: prev.products.map((p) =>
          p.id === prd.id ? { ...p, stockQty: p.stockQty + qtyReceived, purchasePrice: unitCost } : p
        ),
        movements:
          qtyReceived > 0
            ? [
                {
                  id: genId('mov'),
                  productId: prd.id,
                  productName: prd.name,
                  sku: prd.sku,
                  type: 'purchase_receipt',
                  previousQty: prd.stockQty,
                  changeQty: qtyReceived,
                  newQty: prd.stockQty + qtyReceived,
                  reason: `Purchase ${po.poNumber}`,
                  actor: actorName,
                  createdAt: now,
                },
                ...prev.movements,
              ]
            : prev.movements,
      }));
    },
    [state.suppliers, state.products, actorName]
  );

  const addExpense: StoreContextValue['addExpense'] = useCallback(
    (input) => {
      const exp: Expense = {
        ...input,
        id: genId('exp'),
        createdBy: actorName,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({ ...prev, expenses: [exp, ...prev.expenses] }));
    },
    [actorName]
  );

  const addServiceRequest: StoreContextValue['addServiceRequest'] = useCallback((input) => {
    const req: ServiceRequest = {
      ...input,
      id: genId('srv'),
      requestNumber: `SRV-${Date.now().toString().slice(-5)}`,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, serviceRequests: [req, ...prev.serviceRequests] }));
  }, []);

  const updateServiceStatus = useCallback((id: string, status: ServiceRequest['status']) => {
    setState((prev) => ({
      ...prev,
      serviceRequests: prev.serviceRequests.map((r) => (r.id === id ? { ...r, status } : r)),
    }));
  }, []);

  const resetDemoWorkspace = useCallback(() => {
    const demo = createDemoWorkspace();
    localStorage.setItem(STORAGE_KEY_DEMO, JSON.stringify(demo));
    if (mode === 'demo') setState(demo);
  }, [mode]);

  const exportBackupJson = useCallback(() => JSON.stringify(state, null, 2), [state]);

  const importBackupJson = useCallback((raw: string) => {
    try {
      const parsed = JSON.parse(raw) as WorkspaceState;
      if (!parsed.settings || !Array.isArray(parsed.products)) {
        return { ok: false, error: 'Invalid Cornea OS backup file.' };
      }
      setState(parsed);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Could not parse JSON backup.' };
    }
  }, []);

  return (
    <StoreContext.Provider
      value={{
        state,
        mode,
        role,
        actorName,
        darkMode,
        setMode,
        setRole,
        toggleDarkMode,
        updateSettings,
        addProduct,
        adjustStock,
        addCustomer,
        addPrescription,
        commitSale,
        createOpticalOrder,
        transitionOrder,
        addSupplier,
        addPurchase,
        addExpense,
        addServiceRequest,
        updateServiceStatus,
        resetDemoWorkspace,
        importBackupJson,
        exportBackupJson,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
