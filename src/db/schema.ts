import {
  pgTable,
  serial,
  varchar,
  text,
  numeric,
  integer,
  timestamp,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: varchar("username", { length: 50 }).notNull().unique(),
  name: varchar("name", { length: 100 }).notNull(),
  passwordHash: text("password_hash").notNull(),
  role: varchar("role", { length: 20 }).notNull().default("admin"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const timbers = pgTable("timbers", {
  id: serial("id").primaryKey(),
  sku: varchar("sku", { length: 50 }).notNull().unique(),
  name: varchar("name", { length: 200 }).notNull(),
  woodType: varchar("wood_type", { length: 100 }).notNull(),
  category: varchar("category", { length: 100 }).notNull(), // Balok, Kaso, Reng, Papan, Dolken, Papan Cor
  thicknessCm: numeric("thickness_cm", { precision: 8, scale: 2 }).notNull(),
  widthCm: numeric("width_cm", { precision: 8, scale: 2 }).notNull(),
  lengthM: numeric("length_m", { precision: 8, scale: 2 }).notNull(),
  cbmPerPiece: numeric("cbm_per_piece", { precision: 12, scale: 6 }).notNull(), // (T*L*P)/10.000 m3
  stockPieces: integer("stock_pieces").notNull().default(0),
  stockCbm: numeric("stock_cbm", { precision: 12, scale: 4 }).notNull().default("0.0000"),
  minStockWarning: integer("min_stock_warning").notNull().default(15),
  costPricePerPiece: numeric("cost_price_per_piece", { precision: 14, scale: 2 }).notNull().default("0.00"),
  sellingPricePerPiece: numeric("selling_price_per_piece", { precision: 14, scale: 2 }).notNull().default("0.00"),
  sellingPricePerCbm: numeric("selling_price_per_cbm", { precision: 14, scale: 2 }).notNull().default("0.00"),
  storageLocation: varchar("storage_location", { length: 100 }).default("Gudang Utama - Rak A"),
  grade: varchar("grade", { length: 50 }).default("Super"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const customers = pgTable("customers", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 150 }).notNull(),
  phone: varchar("phone", { length: 50 }),
  address: text("address"),
  customerType: varchar("customer_type", { length: 50 }).default("Umum"), // Umum, Kontraktor, Toko Bangunan, Mebel
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  invoiceNo: varchar("invoice_no", { length: 50 }).notNull().unique(),
  customerId: integer("customer_id").references(() => customers.id),
  customerName: varchar("customer_name", { length: 150 }).notNull(),
  customerPhone: varchar("customer_phone", { length: 50 }),
  customerAddress: text("customer_address"),
  subtotal: numeric("subtotal", { precision: 14, scale: 2 }).notNull().default("0.00"),
  discount: numeric("discount", { precision: 14, scale: 2 }).notNull().default("0.00"),
  shippingCost: numeric("shipping_cost", { precision: 14, scale: 2 }).notNull().default("0.00"),
  tax: numeric("tax", { precision: 14, scale: 2 }).notNull().default("0.00"),
  totalAmount: numeric("total_amount", { precision: 14, scale: 2 }).notNull().default("0.00"),
  paymentMethod: varchar("payment_method", { length: 50 }).notNull().default("cash"), // cash, transfer, qris, tempo
  paymentStatus: varchar("payment_status", { length: 50 }).notNull().default("lunas"), // lunas, belum_lunas, tempo
  amountPaid: numeric("amount_paid", { precision: 14, scale: 2 }).notNull().default("0.00"),
  remainingBalance: numeric("remaining_balance", { precision: 14, scale: 2 }).notNull().default("0.00"),
  dueDate: timestamp("due_date", { withTimezone: true }),
  cashierName: varchar("cashier_name", { length: 100 }).default("Admin Rimbi"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const transactionItems = pgTable("transaction_items", {
  id: serial("id").primaryKey(),
  transactionId: integer("transaction_id")
    .references(() => transactions.id, { onDelete: "cascade" })
    .notNull(),
  timberId: integer("timber_id")
    .references(() => timbers.id)
    .notNull(),
  timberName: varchar("timber_name", { length: 200 }).notNull(),
  woodType: varchar("wood_type", { length: 100 }).notNull(),
  dimensions: varchar("dimensions", { length: 100 }).notNull(),
  unitType: varchar("unit_type", { length: 20 }).notNull().default("batang"), // batang | m3
  quantityPieces: integer("quantity_pieces").notNull().default(1),
  quantityCbm: numeric("quantity_cbm", { precision: 12, scale: 6 }).notNull().default("0.000000"),
  unitPrice: numeric("unit_price", { precision: 14, scale: 2 }).notNull().default("0.00"),
  subtotal: numeric("subtotal", { precision: 14, scale: 2 }).notNull().default("0.00"),
});

export const debtPayments = pgTable("debt_payments", {
  id: serial("id").primaryKey(),
  transactionId: integer("transaction_id")
    .references(() => transactions.id, { onDelete: "cascade" })
    .notNull(),
  amount: numeric("amount", { precision: 14, scale: 2 }).notNull(),
  paymentDate: timestamp("payment_date", { withTimezone: true }).defaultNow().notNull(),
  paymentMethod: varchar("payment_method", { length: 50 }).default("cash"),
  notes: text("notes"),
  receivedBy: varchar("received_by", { length: 100 }).default("Kasir Rimbi"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const trakteerDonations = pgTable("trakteer_donations", {
  id: serial("id").primaryKey(),
  donorName: varchar("donor_name", { length: 100 }).notNull().default("Teman Depot Rimbi"),
  units: integer("units").notNull().default(1),
  amount: numeric("amount", { precision: 14, scale: 2 }).notNull().default("6000.00"),
  message: text("message"),
  paymentMethod: varchar("payment_method", { length: 50 }).default("qris"),
  status: varchar("status", { length: 20 }).default("sukses"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
