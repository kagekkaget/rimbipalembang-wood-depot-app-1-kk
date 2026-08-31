import { z } from "zod";

export const loginSchema = z.object({
  username: z
    .string()
    .min(3, "Username minimal 3 karakter")
    .max(50, "Username maksimal 50 karakter")
    .regex(/^[a-zA-Z0-9_-]+$/, "Username hanya boleh huruf, angka, garis bawah, dan strip"),
  password: z.string().min(4, "Password minimal 4 karakter"),
});

export const timberInputSchema = z.object({
  sku: z.string().min(2, "SKU wajib diisi").max(50),
  name: z.string().min(3, "Nama kayu wajib diisi").max(200),
  woodType: z.string().min(2, "Jenis kayu wajib dipilih"),
  category: z.string().min(2, "Kategori kayu wajib dipilih"),
  thicknessCm: z.coerce.number().positive("Tebal harus lebih dari 0"),
  widthCm: z.coerce.number().positive("Lebar harus lebih dari 0"),
  lengthM: z.coerce.number().positive("Panjang harus lebih dari 0"),
  stockPieces: z.coerce.number().int().nonnegative("Stok batang tidak boleh negatif"),
  minStockWarning: z.coerce.number().int().nonnegative("Batas minimum tidak boleh negatif").default(15),
  costPricePerPiece: z.coerce.number().nonnegative("Harga modal per batang tidak boleh negatif").default(0),
  sellingPricePerPiece: z.coerce.number().nonnegative("Harga jual per batang tidak boleh negatif").default(0),
  sellingPricePerCbm: z.coerce.number().nonnegative("Harga jual per m³ tidak boleh negatif").default(0),
  storageLocation: z.string().optional().default("Gudang Utama"),
  grade: z.string().optional().default("Grade A"),
  notes: z.string().optional().default(""),
});

export const transactionItemSchema = z.object({
  timberId: z.coerce.number().positive(),
  timberName: z.string().min(1),
  woodType: z.string().min(1),
  dimensions: z.string().min(1),
  unitType: z.enum(["batang", "m3"]),
  quantityPieces: z.coerce.number().int().positive("Jumlah batang minimal 1"),
  quantityCbm: z.coerce.number().nonnegative(),
  unitPrice: z.coerce.number().positive("Harga satuan harus lebih dari 0"),
  subtotal: z.coerce.number().positive("Subtotal harus lebih dari 0"),
});

export const posTransactionSchema = z.object({
  customerName: z.string().min(2, "Nama pelanggan minimal 2 karakter").max(150),
  customerPhone: z.string().optional().default(""),
  customerAddress: z.string().optional().default(""),
  customerType: z.string().optional().default("Umum"),
  items: z.array(transactionItemSchema).min(1, "Minimal 1 barang belanjaan"),
  subtotal: z.coerce.number().nonnegative(),
  discount: z.coerce.number().nonnegative().default(0),
  shippingCost: z.coerce.number().nonnegative().default(0),
  tax: z.coerce.number().nonnegative().default(0),
  totalAmount: z.coerce.number().positive("Total transaksi harus lebih dari 0"),
  paymentMethod: z.enum(["cash", "transfer", "qris", "tempo"]),
  paymentStatus: z.enum(["lunas", "belum_lunas", "tempo"]).default("lunas"),
  amountPaid: z.coerce.number().nonnegative().default(0),
  remainingBalance: z.coerce.number().nonnegative().default(0),
  dueDate: z.string().optional().nullable(),
  cashierName: z.string().optional().default("Kasir Rimbi"),
  notes: z.string().optional().default(""),
});

export const debtPaymentSchema = z.object({
  transactionId: z.coerce.number().positive(),
  amount: z.coerce.number().positive("Nominal pembayaran harus lebih dari 0"),
  paymentMethod: z.enum(["cash", "transfer", "qris"]).default("cash"),
  notes: z.string().optional().default(""),
  receivedBy: z.string().optional().default("Kasir Rimbi"),
});

export const trakteerDonationSchema = z.object({
  donorName: z.string().min(1).max(100).default("Teman Depot Rimbi"),
  units: z.coerce.number().int().positive(),
  amount: z.coerce.number().positive(),
  message: z.string().optional().default(""),
  paymentMethod: z.string().optional().default("qris"),
});
