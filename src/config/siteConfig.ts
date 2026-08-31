export interface SiteConfig {
  appName: string;
  shortName: string;
  tagline: string;
  companyName: string;
  ownerLicense: string;
  address: {
    street: string;
    subdistrict: string;
    city: string;
    province: string;
    postalCode: string;
    full: string;
    landmark: string;
  };
  contact: {
    phone: string;
    whatsapp: string;
    whatsappFormatted: string;
    email: string;
    operationalHours: string;
  };
  banking: {
    bankName: string;
    accountNumber: string;
    accountHolder: string;
    qrisNmid: string;
    merchantName: string;
  };
  trakteer: {
    buttonText: string;
    creatorName: string;
    unitPrice: number;
    unitName: string;
    multiplierPresets: number[];
    qrisNmid: string;
  };
  woodTypes: string[];
  categories: string[];
  units: { id: string; label: string; description: string }[];
}

export const siteConfig: SiteConfig = {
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
  woodTypes: [
    "Meranti Merah",
    "Kayu Ulin (Kayu Besi)",
    "Gelam / Dolken Palembang",
    "Tembalun Palembang",
    "Racuk Campur Palembang",
    "Kampar Samarinda",
    "Mahoni Super",
    "Keruing / Kruing",
    "Sungkai Indah",
    "Sengon / Albasia Cor",
    "Medang Kuning",
  ],
  categories: [
    "Balok",
    "Kaso",
    "Reng",
    "Papan",
    "Dolken / Tiang Pancang",
    "Papan Cor",
    "List & Profil Kayu",
    "Blandar / Gelagar",
  ],
  units: [
    { id: "batang", label: "Batang / Pcs", description: "Per satuan batang kayu fisik" },
    { id: "m3", label: "Kubik (m³)", description: "Per meter kubik volume kayu" },
    { id: "ikat", label: "Ikat / Bundel", description: "Khusus reng atau kaso kecil (10-25 batang)" },
  ],
};

export default siteConfig;
