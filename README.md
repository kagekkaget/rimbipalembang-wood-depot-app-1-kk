# 🪵 RimbiPalembang — Sistem Informasi Depot Kayu Hutan Palembang

> **Sistem Informasi & POS Modern, Cepat, Responsif, Interaktif, dan Aman untuk Depot Kayu Hutan di Palembang, Sumatera Selatan.**  
> **Lisensi:** Open Source oleh MZF - 2026

---

## 🌟 Ringkasan Fitur Utama

1. **Dashboard Utama & Analytics Real-time**:
   - Visualisasi ringkas omset harian & bulanan, total kubikasi (m³), dan jumlah batang stok kayu.
   - Peringatan dini stok menipis (*low-stock warning*) otomatis saat kayu mendekati batas minimum.
   - Grafik tren penjualan mingguan dan daftar jenis kayu terlaris (*Meranti Merah, Ulin, Gelam Palembang, dll.*).

2. **Manajemen Stok Kayu Komprehensif (CRUD)**:
   - Manajemen jenis kayu khas Sumatera Selatan (Meranti Merah, Ulin Kalimantan/Besi, Dolken Gelam rawa Musi, Tembalun, Racuk Campur, Kampar, Sengon, Mahoni).
   - Dimensi kayu: Tebal (cm), Lebar (cm), Panjang (meter).
   - **Kalkulasi Otomatis Kubikasi**:
     $$\text{Kubikasi per batang } (m^3) = \frac{\text{Tebal (cm)} \times \text{Lebar (cm)} \times \text{Panjang (m)}}{10.000}$$
   - Konversi harga per m³ ke harga per batang secara akurat.
   - Lokasi penyimpanan rak & gudang, grade kualitas, serta status stok.

3. **POS / Kasir Simpel & Cepat**:
   - Mode input fleksibel: Kasir dapat menjual berdasarkan **jumlah batang** ataupun **jumlah kubikasi ($m^3$)**.
   - Kalkulator estimasi instan untuk pembeli di tempat.
   - Pencetakan Nota/Struk Digital kasir (dukungan printer Thermal 58mm/80mm & format Faktur/Surat Jalan A4).
   - **Fitur Catat Piutang / Tempo**: Pencatatan uang muka (DP), sisa tagihan tempo, tanggal jatuh tempo, dan riwayat pembayaran cicilan pelanggan.

4. **Keamanan Ekstra (Anti-Cracker)**:
   - Sanitasi input ketat (mencegah SQL Injection & Cross-Site Scripting / XSS).
   - Otentikasi Admin & Kasir berbasis JWT Token aman dengan HTTP-Only Cookie.
   - Validasi skema ketat menggunakan **Zod**.
   - Rate-limiting pelindung dari serangan *brute force*.

5. **Floating Widget Dukungan (Trakteer)**:
   - Tombol melayang di sudut kanan bawah: *"Web app ini gratis & bebas iklan. Kopi kecil, server tetap jalan"*.
   - Pop-up modal interaktif tanpa berpindah halaman (*stay on page*).
   - Pilihan nominal kelipatan Rp6.000,- (Rp6.000, Rp12.000, Rp24.000, Rp48.000, Rp96.000, dst.).
   - QR Code / QRIS dinamis sesuai nominal yang dipilih.

6. **Konfigurasi Modular**:
   - File konfigurasi mandiri di `src/config/siteConfig.ts` & `src/config/siteConfig.js` sehingga nama depot, alamat, kontak WhatsApp, nomor rekening, dan logo dapat diubah sewaktu-waktu dengan sangat mudah.

---

## 🛠️ Stack Teknologi

- **Frontend**: React 19, Next.js App Router, Tailwind CSS, Lucide-React Icons.
- **Backend & Database**: Neon Serverless PostgreSQL / PostgreSQL, Drizzle ORM, Zod Validation.
- **Utilities**: QR Code Generator, JSZip on-demand code exporter, bcryptjs security.

---

## 🚀 Panduan Instalasi & Setup

### 1. Prasyarat Sistem
- **Node.js**: versi 18.x atau versi 20+ ke atas
- **npm** atau **pnpm** / **yarn**
- Akun database **Neon PostgreSQL** (serverless) atau instance PostgreSQL lokal

### 2. Kloning / Ekstrak Proyek
```bash
git clone https://github.com/mzf/rimbipalembang.git
cd rimbipalembang
npm install
```

### 3. Konfigurasi Database Neon PostgreSQL (`.env`)
Buat file `.env` di folder utama proyek (salin dari `.env.example`):
```bash
cp .env.example .env
```
Buka `.env` dan masukkan connection string Neon Anda:
```env
# Neon Serverless PostgreSQL URL (dengan flag ?sslmode=require)
DATABASE_URL="postgresql://neondb_owner:npg_xxxxxx@ep-cool-wood-123456.ap-southeast-1.aws.neon.tech/neondb?sslmode=require"

# JWT Secret Token Key
JWT_SECRET="rimbi_palembang_super_secret_jwt_key_2026_mzf_production"
```

> **Tips Neon:** Pada dashboard Neon Console (*console.neon.tech*), pilih menu *Dashboard* > *Connection Details* > pilih *Pooled Connection* atau *Direct* lalu salin URL-nya.

### 4. Migrasi & Push Skema Database
Jalankan perintah berikut untuk membuat seluruh tabel secara otomatis di Neon PostgreSQL:
```bash
npx drizzle-kit push
```

### 5. Inisialisasi Data Default (Seeding)
Jalankan data seeder untuk mengisi jenis kayu Palembang dan akun pengguna awal:
```bash
npx tsx src/db/run-seed.ts
```

Akun bawaan default yang dibuat:
- **Admin**: `admin` / Password: `admin123`
- **Kasir**: `kasir` / Password: `kasir123`

### 6. Menjalankan Server Aplikasi
- **Mode Pengembangan (Development)**:
  ```bash
  npm run dev
  ```
  Buka browser di `http://localhost:3000`.

- **Mode Produksi (Production)**:
  ```bash
  npm run build
  npm run start
  ```

---

## 📁 Struktur Folder Proyek

```
rimbipalembang/
├── src/
│   ├── app/                    # Next.js App Router (Halaman & API Routes)
│   │   ├── api/
│   │   │   ├── analytics/      # API Analytics & Omset
│   │   │   ├── auth/           # API Login, Me, Logout
│   │   │   ├── customers/      # API Direktori Pelanggan
│   │   │   ├── debt/           # API Pembayaran Piutang / Tempo
│   │   │   ├── download-source/# API Pembuat ZIP Source Code
│   │   │   ├── pos/            # API Kasir & Transaksi Faktur
│   │   │   ├── timbers/        # API CRUD Stok Kayu
│   │   │   └── trakteer/       # API Dukungan Donasi Kopi
│   │   ├── globals.css         # Styling Tailwind CSS
│   │   ├── layout.tsx          # Master Layout App
│   │   └── page.tsx            # Antarmuka Aplikasi Terpadu RimbiPalembang
│   ├── components/             # Komponen UI Modular
│   │   ├── CalculatorModal.tsx # Kalkulator Kubikasi Instan
│   │   ├── DashboardTab.tsx    # Tampilan Dashboard & Statistik
│   │   ├── DebtTab.tsx         # Manajemen Piutang & Tempo
│   │   ├── DocumentationTab.tsx# Panduan & Dokumentasi Lengkap
│   │   ├── Footer.tsx          # Footer dengan Lisensi & Download ZIP
│   │   ├── Header.tsx          # Navbar, Jam Operasional, Info Depot
│   │   ├── InvoicePrintModal.tsx# Cetak Struk Kasir & Surat Jalan
│   │   ├── LoginModal.tsx      # Modal Login Admin / Kasir
│   │   ├── PosTab.tsx          # Halaman Kasir / Transaksi Kayu
│   │   ├── TimberStockTab.tsx  # CRUD Stok Kayu & Low-Stock Warning
│   │   └── TrakteerWidget.tsx  # Floating Widget Kopi Trakteer & QRIS
│   ├── config/
│   │   ├── siteConfig.ts       # File Konfigurasi Terpusat (TS)
│   │   └── siteConfig.js       # File Konfigurasi Terpusat (JS)
│   ├── db/
│   │   ├── index.ts            # Koneksi Database PostgreSQL
│   │   ├── schema.ts           # Skema Tabel Drizzle ORM
│   │   ├── seed.ts             # Logika Seeding Kayu Palembang
│   │   └── run-seed.ts         # Runner Seeding
│   └── lib/
│       ├── auth-server.ts      # Server Session Resolver
│       ├── security.ts         # XSS Sanitizer, JWT, Bcrypt, Rate Limiting
│       ├── timber-calc.ts      # Rumus Kubikasi & Format Mata Uang
│       └── validation.ts       # Skema Validasi Zod
├── drizzle.config.json         # Konfigurasi Drizzle Kit
├── README.md                   # Dokumentasi Lengkap
└── package.json
```

---

## 🪵 Rumus Standar Kubikasi Kayu Palembang

- **Kubikasi 1 Batang ($m^3$)**:
  $$\frac{\text{Tebal (cm)} \times \text{Lebar (cm)} \times \text{Panjang (m)}}{10.000}$$
- **Jumlah Batang dalam 1 Kubik ($m^3$)**:
  $$\frac{10.000}{\text{Tebal (cm)} \times \text{Lebar (cm)} \times \text{Panjang (m)}}$$
- **Harga per Batang**:
  $$\text{Kubikasi per batang} \times \text{Harga Jual per } m^3$$

---

## ☕ Dukungan & Lisensi

Aplikasi ini bersifat **Open Source oleh MZF - 2026**.  
Dibuat dengan cinta untuk memajukan industri hasil hutan dan depot perkayuan di Kota Palembang dan sekitarnya.
