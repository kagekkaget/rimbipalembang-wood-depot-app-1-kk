import { db } from "./index";
import { users, timbers, customers, transactions, transactionItems, debtPayments, trakteerDonations } from "./schema";
import { hashPassword } from "../lib/security";
import { calculateCbmPerPiece, calculateTotalCbm } from "../lib/timber-calc";
import { count } from "drizzle-orm";

export async function seedDatabase() {
  console.log("Memulai inisialisasi data depot RimbiPalembang...");

  // Cek apakah user sudah ada
  const existingUsers = await db.select({ value: count() }).from(users);
  if (existingUsers[0].value > 0) {
    console.log("Database telah memiliki data, melewati seeding.");
    return;
  }

  // 1. Seed Users
  const adminPass = await hashPassword("admin123");
  const cashierPass = await hashPassword("kasir123");

  await db.insert(users).values([
    {
      username: "admin",
      name: "Bapak Herman (Kepala Depot)",
      passwordHash: adminPass,
      role: "admin",
    },
    {
      username: "kasir",
      name: "Siti Rahma (Kasir Utama)",
      passwordHash: cashierPass,
      role: "kasir",
    },
  ]);
  console.log("✓ User default berhasil dibuat: admin / kasir");

  // 2. Seed Timbers
  const timberData = [
    {
      sku: "RMB-MER-BALOK-612",
      name: "Meranti Merah Balok (6 × 12 × 400 cm)",
      woodType: "Meranti Merah",
      category: "Balok",
      thicknessCm: "6.00",
      widthCm: "12.00",
      lengthM: "4.00",
      cbmPerPiece: calculateCbmPerPiece(6, 12, 4).toString(),
      stockPieces: 140,
      minStockWarning: 20,
      costPricePerPiece: "145000.00",
      sellingPricePerPiece: "185000.00",
      sellingPricePerCbm: "6423000.00",
      storageLocation: "Gudang A - Blok Kayu Merah",
      grade: "Grade Super Oven",
      notes: "Kering alami, lurus tanpa kulit, sangat cocok untuk kusen dan balok kuda-kuda.",
    },
    {
      sku: "RMB-MER-KASO-57",
      name: "Meranti Merah Kaso (5 × 7 × 400 cm)",
      woodType: "Meranti Merah",
      category: "Kaso",
      thicknessCm: "5.00",
      widthCm: "7.00",
      lengthM: "4.00",
      cbmPerPiece: calculateCbmPerPiece(5, 7, 4).toString(),
      stockPieces: 280,
      minStockWarning: 40,
      costPricePerPiece: "68000.00",
      sellingPricePerPiece: "92000.00",
      sellingPricePerCbm: "6571000.00",
      storageLocation: "Gudang A - Rak Kaso 1",
      grade: "Super",
      notes: "Kayu rangka atap dan plafon kualitas utama Palembang.",
    },
    {
      sku: "RMB-MER-RENG-34",
      name: "Meranti Merah Reng (3 × 4 × 400 cm)",
      woodType: "Meranti Merah",
      category: "Reng",
      thicknessCm: "3.00",
      widthCm: "4.00",
      lengthM: "4.00",
      cbmPerPiece: calculateCbmPerPiece(3, 4, 4).toString(),
      stockPieces: 450,
      minStockWarning: 50,
      costPricePerPiece: "24000.00",
      sellingPricePerPiece: "34000.00",
      sellingPricePerCbm: "7083000.00",
      storageLocation: "Gudang A - Rak Reng 2",
      grade: "Super",
      notes: "Kayu dudukan genteng / seng spandek.",
    },
    {
      sku: "RMB-MER-PAPAN-320",
      name: "Meranti Merah Papan (3 × 20 × 400 cm)",
      woodType: "Meranti Merah",
      category: "Papan",
      thicknessCm: "3.00",
      widthCm: "20.00",
      lengthM: "4.00",
      cbmPerPiece: calculateCbmPerPiece(3, 20, 4).toString(),
      stockPieces: 85,
      minStockWarning: 15,
      costPricePerPiece: "125000.00",
      sellingPricePerPiece: "165000.00",
      sellingPricePerCbm: "6875000.00",
      storageLocation: "Gudang A - Rak Papan Datar",
      grade: "Grade A",
      notes: "Kayu lisplang, anak tangga, daun pintu lebar.",
    },
    {
      sku: "RMB-ULN-BALOK-812",
      name: "Kayu Ulin / Besi Balok Tiang (8 × 12 × 400 cm)",
      woodType: "Kayu Ulin (Kayu Besi)",
      category: "Balok",
      thicknessCm: "8.00",
      widthCm: "12.00",
      lengthM: "4.00",
      cbmPerPiece: calculateCbmPerPiece(8, 12, 4).toString(),
      stockPieces: 42,
      minStockWarning: 10,
      costPricePerPiece: "380000.00",
      sellingPricePerPiece: "490000.00",
      sellingPricePerCbm: "12760000.00",
      storageLocation: "Lapangan Terbuka Ulin - Sektor C",
      grade: "Kelas Kuat I (Tahan Air & Rayap)",
      notes: "Kayu besi Kalimantan asli, sangat tahan rendaman air rawa Musi.",
    },
    {
      sku: "RMB-ULN-DECK-210",
      name: "Kayu Ulin Papan Decking Outdoor (2 × 10 × 400 cm)",
      woodType: "Kayu Ulin (Kayu Besi)",
      category: "Papan",
      thicknessCm: "2.00",
      widthCm: "10.00",
      lengthM: "4.00",
      cbmPerPiece: calculateCbmPerPiece(2, 10, 4).toString(),
      stockPieces: 9, // Sengaja sedikit (<15) untuk testing low stock alert!
      minStockWarning: 15,
      costPricePerPiece: "115000.00",
      sellingPricePerPiece: "155000.00",
      sellingPricePerCbm: "19375000.00",
      storageLocation: "Lapangan Terbuka Ulin - Sektor C",
      grade: "Kelas Kuat I",
      notes: "STOK MENIPIS! Papan lantai dermaga, teras outdoor & tepi kolam renang.",
    },
    {
      sku: "RMB-GLM-PANCANG-810",
      name: "Kayu Gelam Dolken Pancang Rawa (Ø 8-10 cm × 400 cm)",
      woodType: "Gelam / Dolken Palembang",
      category: "Dolken / Tiang Pancang",
      thicknessCm: "9.00",
      widthCm: "9.00",
      lengthM: "4.00",
      cbmPerPiece: calculateCbmPerPiece(9, 9, 4).toString(),
      stockPieces: 650,
      minStockWarning: 100,
      costPricePerPiece: "26000.00",
      sellingPricePerPiece: "36000.00",
      sellingPricePerCbm: "11111000.00",
      storageLocation: "Lapangan Gelam - Sektor D (Dekat Gerbang Masuk)",
      grade: "Batang Utuh Segar",
      notes: "Khas pondasi bangunan rawa Palembang. Awet berpuluh-puluh tahun di dalam tanah basah.",
    },
    {
      sku: "RMB-GLM-KASO-68",
      name: "Kayu Gelam Dolken Kaso Bulat (Ø 6-8 cm × 400 cm)",
      woodType: "Gelam / Dolken Palembang",
      category: "Dolken / Tiang Pancang",
      thicknessCm: "7.00",
      widthCm: "7.00",
      lengthM: "4.00",
      cbmPerPiece: calculateCbmPerPiece(7, 7, 4).toString(),
      stockPieces: 480,
      minStockWarning: 80,
      costPricePerPiece: "17000.00",
      sellingPricePerPiece: "24000.00",
      sellingPricePerCbm: "12244000.00",
      storageLocation: "Lapangan Gelam - Sektor D",
      grade: "Kualitas Standar Proyek",
      notes: "Tiang perancah steger cor dak dan penahan galian tanah.",
    },
    {
      sku: "RMB-TMB-BALOK-615",
      name: "Kayu Tembalun Balok Konstruksi (6 × 15 × 400 cm)",
      woodType: "Tembalun Palembang",
      category: "Balok",
      thicknessCm: "6.00",
      widthCm: "15.00",
      lengthM: "4.00",
      cbmPerPiece: calculateCbmPerPiece(6, 15, 4).toString(),
      stockPieces: 75,
      minStockWarning: 20,
      costPricePerPiece: "160000.00",
      sellingPricePerPiece: "205000.00",
      sellingPricePerCbm: "5694000.00",
      storageLocation: "Gudang B - Sektor Tembalun",
      grade: "Kelas Kuat II",
      notes: "Kayu rimba asli Sumatera Selatan, serat padat tahan beban.",
    },
    {
      sku: "RMB-RCK-KASO-46",
      name: "Kayu Racuk Palembang Kaso Proyek (4 × 6 × 400 cm)",
      woodType: "Racuk Campur Palembang",
      category: "Kaso",
      thicknessCm: "4.00",
      widthCm: "6.00",
      lengthM: "4.00",
      cbmPerPiece: calculateCbmPerPiece(4, 6, 4).toString(),
      stockPieces: 8, // Stok menipis (<15) untuk warning dashboard!
      minStockWarning: 30,
      costPricePerPiece: "28000.00",
      sellingPricePerPiece: "39000.00",
      sellingPricePerCbm: "4062000.00",
      storageLocation: "Gudang B - Rak Racuk Proyek",
      grade: "Ekonomis",
      notes: "STOK KRITIS! Sangat dicari kontraktor untuk bekisting cor dan steger ekonomis.",
    },
    {
      sku: "RMB-KMP-BALOK-815",
      name: "Kayu Kampar Balok (8 × 15 × 400 cm)",
      woodType: "Kampar Samarinda",
      category: "Balok",
      thicknessCm: "8.00",
      widthCm: "15.00",
      lengthM: "4.00",
      cbmPerPiece: calculateCbmPerPiece(8, 15, 4).toString(),
      stockPieces: 35,
      minStockWarning: 10,
      costPricePerPiece: "310000.00",
      sellingPricePerPiece: "395000.00",
      sellingPricePerCbm: "8229000.00",
      storageLocation: "Gudang Utama - Rak Tertutup Kampar",
      grade: "Super Oven",
      notes: "Tekstur halus berserat indah, pilihan utama kusen mewah kantor & ruko Palembang.",
    },
    {
      sku: "RMB-SGN-COR-220",
      name: "Kayu Sengon / Albasia Papan Cor Bekisting (2 × 20 × 300 cm)",
      woodType: "Sengon / Albasia Cor",
      category: "Papan Cor",
      thicknessCm: "2.00",
      widthCm: "20.00",
      lengthM: "3.00",
      cbmPerPiece: calculateCbmPerPiece(2, 20, 3).toString(),
      stockPieces: 520,
      minStockWarning: 100,
      costPricePerPiece: "18000.00",
      sellingPricePerPiece: "26000.00",
      sellingPricePerCbm: "2166000.00",
      storageLocation: "Gudang Cor Luar - Tumpukan 3",
      grade: "Papan Cor Proyek",
      notes: "Papan ringan dan ekonomis khusus pengecoran sloof, kolom, dan lantai dak.",
    },
  ];

  for (const item of timberData) {
    const cbmVal = parseFloat(item.cbmPerPiece);
    const stockCbm = calculateTotalCbm(cbmVal, item.stockPieces).toString();
    await db.insert(timbers).values({
      ...item,
      stockCbm,
    });
  }
  console.log(`✓ ${timberData.length} Jenis kayu stok Palembang berhasil di-seed.`);

  // 3. Seed Customers
  const customerList = await db
    .insert(customers)
    .values([
      {
        name: "CV. Sriwijaya Mandiri Konstruksi",
        phone: "0812-7100-2233",
        address: "Jl. Kolonel H. Barlian KM 9, Sukarami, Palembang",
        customerType: "Kontraktor",
      },
      {
        name: "PT. Musi Mega Perkasa (Proyek Perumahan)",
        phone: "0813-6789-9900",
        address: "Jl. Basuki Rahmat No. 120, Palembang",
        customerType: "Kontraktor",
      },
      {
        name: "Toko Bangunan Lemabang Abadi",
        phone: "0852-6800-4411",
        address: "Jl. R.E. Martadinata, Lemabang, Palembang",
        customerType: "Toko Bangunan",
      },
      {
        name: "Pak Hendra (Pengrajin Mebel Celentang)",
        phone: "0819-2233-4455",
        address: "Jl. Brigjen Hasan Kasim, Celentang, Palembang",
        customerType: "Mebel",
      },
      {
        name: "Bapak Bambang Supriyadi (Pribadi)",
        phone: "0812-7345-6789",
        address: "Kompleks Perumahan Citra Grand City Palembang",
        customerType: "Umum",
      },
    ])
    .returning();
  console.log("✓ Customer default berhasil dibuat.");

  // 4. Seed Transactions
  const seededTimbers = await db.select().from(timbers);
  const timberMerantiBalok = seededTimbers.find((t) => t.sku === "RMB-MER-BALOK-612");
  const timberGelam = seededTimbers.find((t) => t.sku === "RMB-GLM-PANCANG-810");
  const timberUlin = seededTimbers.find((t) => t.sku === "RMB-ULN-BALOK-812");
  const timberKaso = seededTimbers.find((t) => t.sku === "RMB-MER-KASO-57");

  // Transaksi 1: CV Sriwijaya (Tempo / Belum Lunas - Piutang Aktif)
  const tx1Date = new Date();
  tx1Date.setDate(tx1Date.getDate() - 5);
  const dueDate1 = new Date();
  dueDate1.setDate(dueDate1.getDate() + 10);

  const [t1] = await db
    .insert(transactions)
    .values({
      invoiceNo: "INV-RMB-202604-0001",
      customerId: customerList[0].id,
      customerName: customerList[0].name,
      customerPhone: customerList[0].phone,
      customerAddress: customerList[0].address,
      subtotal: "9100000.00",
      discount: "200000.00",
      shippingCost: "250000.00",
      tax: "0.00",
      totalAmount: "9150000.00",
      paymentMethod: "tempo",
      paymentStatus: "tempo",
      amountPaid: "4000000.00",
      remainingBalance: "5150000.00",
      dueDate: dueDate1,
      cashierName: "Herman (Admin)",
      notes: "Pengiriman tahap 1 proyek ruko Sekip. Jatuh tempo 10 hari lagi.",
      createdAt: tx1Date,
    })
    .returning();

  if (timberMerantiBalok && timberGelam) {
    await db.insert(transactionItems).values([
      {
        transactionId: t1.id,
        timberId: timberMerantiBalok.id,
        timberName: timberMerantiBalok.name,
        woodType: timberMerantiBalok.woodType,
        dimensions: "6 × 12 × 400 cm",
        unitType: "batang",
        quantityPieces: 30,
        quantityCbm: (0.0288 * 30).toString(),
        unitPrice: "185000.00",
        subtotal: "5550000.00",
      },
      {
        transactionId: t1.id,
        timberId: timberGelam.id,
        timberName: timberGelam.name,
        woodType: timberGelam.woodType,
        dimensions: "Ø 8-10 cm × 400 cm",
        unitType: "batang",
        quantityPieces: 100,
        quantityCbm: (0.0324 * 100).toString(),
        unitPrice: "35500.00",
        subtotal: "3550000.00",
      },
    ]);

    // Catat uang muka / DP di tabel debt payments
    await db.insert(debtPayments).values({
      transactionId: t1.id,
      amount: "4000000.00",
      paymentDate: tx1Date,
      paymentMethod: "transfer",
      notes: "DP Uang Muka Proyek (BCA)",
      receivedBy: "Herman",
    });
  }

  // Transaksi 2: Pak Bambang (Tunai / Lunas Cash)
  const tx2Date = new Date();
  tx2Date.setDate(tx2Date.getDate() - 1);

  const [t2] = await db
    .insert(transactions)
    .values({
      invoiceNo: "INV-RMB-202604-0002",
      customerId: customerList[4].id,
      customerName: customerList[4].name,
      customerPhone: customerList[4].phone,
      customerAddress: customerList[4].address,
      subtotal: "1960000.00",
      discount: "60000.00",
      shippingCost: "100000.00",
      tax: "0.00",
      totalAmount: "2000000.00",
      paymentMethod: "cash",
      paymentStatus: "lunas",
      amountPaid: "2000000.00",
      remainingBalance: "0.00",
      cashierName: "Siti Rahma",
      notes: "Diangkut pakai pick-up depot ke Citra Grand City.",
      createdAt: tx2Date,
    })
    .returning();

  if (timberUlin && timberKaso) {
    await db.insert(transactionItems).values([
      {
        transactionId: t2.id,
        timberId: timberUlin.id,
        timberName: timberUlin.name,
        woodType: timberUlin.woodType,
        dimensions: "8 × 12 × 400 cm",
        unitType: "batang",
        quantityPieces: 2,
        quantityCbm: (0.0384 * 2).toString(),
        unitPrice: "490000.00",
        subtotal: "980000.00",
      },
      {
        transactionId: t2.id,
        timberId: timberKaso.id,
        timberName: timberKaso.name,
        woodType: timberKaso.woodType,
        dimensions: "5 × 7 × 400 cm",
        unitType: "batang",
        quantityPieces: 10,
        quantityCbm: (0.014 * 10).toString(),
        unitPrice: "98000.00",
        subtotal: "980000.00",
      },
    ]);
  }

  // Transaksi 3: Toko Lemabang (Lunas Transfer QRIS)
  const tx3Date = new Date();
  const [t3] = await db
    .insert(transactions)
    .values({
      invoiceNo: "INV-RMB-202604-0003",
      customerId: customerList[2].id,
      customerName: customerList[2].name,
      customerPhone: customerList[2].phone,
      customerAddress: customerList[2].address,
      subtotal: "3600000.00",
      discount: "0.00",
      shippingCost: "150000.00",
      tax: "0.00",
      totalAmount: "3750000.00",
      paymentMethod: "qris",
      paymentStatus: "lunas",
      amountPaid: "3750000.00",
      remainingBalance: "0.00",
      cashierName: "Siti Rahma",
      notes: "Pembayaran QRIS Merchant BCA Rimbi",
      createdAt: tx3Date,
    })
    .returning();

  if (timberGelam) {
    await db.insert(transactionItems).values([
      {
        transactionId: t3.id,
        timberId: timberGelam.id,
        timberName: timberGelam.name,
        woodType: timberGelam.woodType,
        dimensions: "Ø 8-10 cm × 400 cm",
        unitType: "batang",
        quantityPieces: 100,
        quantityCbm: (0.0324 * 100).toString(),
        unitPrice: "36000.00",
        subtotal: "3600000.00",
      },
    ]);
  }

  // 5. Seed Trakteer Support
  await db.insert(trakteerDonations).values([
    {
      donorName: "Mandor Alex Musi",
      units: 2,
      amount: "12000.00",
      message: "Mantap aplikasinyo mang! Mudahkan nian ngitung kubikasi kayu di Palembang.",
      paymentMethod: "qris",
      status: "sukses",
    },
    {
      donorName: "Pak Haji Dahlan",
      units: 4,
      amount: "24000.00",
      message: "Terima kasih aplikasinya sangat ngebantu depot kami. Semangat mas MZF!",
      paymentMethod: "qris",
      status: "sukses",
    },
  ]);

  console.log("✓ Seeding database RimbiPalembang selesai dengan sukses!");
}
