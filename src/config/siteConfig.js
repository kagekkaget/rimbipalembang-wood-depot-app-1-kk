// Konfigurasi Terpusat RimbiPalembang - Sistem Informasi Depot Kayu Hutan Palembang
// Mudah disesuaikan sewaktu-waktu: Nama Depot, Logo, Alamat, Kontak, Rekening, dan Trakteer

export const siteConfig = {
  appName: "RimbiPalembang",
  shortName: "Rimbi",
  tagline: "Sistem Informasi & POS Depot Kayu Hutan Palembang",
  companyName: "UD. Rimbi Palembang — Depot Kayu Hutan & Hasil Hutan Terpadu",
  ownerLicense: "Open Source oleh MZF - 2026",
  address: {
    street: "Jl. Residen Abdul Rozak No. 88, RT 014 / RW 004",
    subdistrict: "Kalidoni",
    city: "Kota Palembang",
    province: "Sumatera Selatan",
    postalCode: "30114",
    full: "Jl. Residen Abdul Rozak No. 88, Kalidoni, Kota Palembang, Sumatera Selatan 30114",
    landmark: "Dekat Simpang Celentang & Simpang Patal",
  },
  contact: {
    phone: "+62 711 712980",
    whatsapp: "6281278901234",
    whatsappFormatted: "+62 812-7890-1234",
    email: "depot.rimbi.palembang@gmail.com",
    operationalHours: "Senin - Sabtu: 07.30 - 17.00 WIB (Minggu Siaga Pengiriman)",
  },
  banking: {
    bankName: "Bank Central Asia (BCA)",
    accountNumber: "021-8890-771",
    accountHolder: "UD RIMBI PALEMBANG",
    qrisNmid: "ID1020268899120",
    merchantName: "DEPOT KAYU RIMBI PALEMBANG",
  },
  trakteer: {
    buttonText: "Web app ini gratis & bebas iklan. Kopi kecil, server tetap jalan",
    creatorName: "MZF (Developer RimbiPalembang)",
    unitPrice: 6000,
    unitName: "Cangkir Kopi Khas Palembang",
    multiplierPresets: [6000, 12000, 24000, 48000, 96000, 150000],
    qrisNmid: "ID2026TRAKTEERMZF01",
  },
};

export default siteConfig;
