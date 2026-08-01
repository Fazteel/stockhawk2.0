# 🦅 StockHawk - System Management Barang, Transaksi & Gudang

## 🛠️ Teknologi yang Digunakan (Tech Stack)

### Frontend
- **Framework**: React.js (Vite)
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **HTTP Client**: Axios
- **Routing**: React Router DOM v6

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js (ES Modules)
- **ORM**: Prisma ORM
- **Database**: MySQL
- **Auth**: JSON Web Token (JWT) & bcryptjs

---

## 🚀 Panduan Instalasi & Jalankan Aplikasi

### 1. Prasyarat System
- Node.js versi 18.x atau lebih baru
- Database MySQL Server (Port `3308` atau sesuaikan `.env`)

### 2. Konfigurasi Database (`backend/.env`)
Buat atau sesuaikan file `backend/.env`:
```env
DATABASE_URL="mysql://root:123456@localhost:3308/inventory_db"
JWT_SECRET="stockhawk_secret_key_2026"
PORT=5001
```

### 3. Migrasi & Synchronize Schema Database
Jalankan perintah berikut pada direktori `backend`:
```bash
cd backend
npm install
npx prisma db push
npx prisma generate
```

### 4. Jalankan Aplikasi (Development Server)
Dari root folder proyek, Anda dapat menjalankan backend dan frontend sekaligus:

```bash
# Jalankan Backend Server (Port 5001)
npm run dev:backend

# Jalankan Frontend App (Port 3000)
npm run dev:frontend
```

Buka browser dan akses: `http://localhost:3000`

---

## 🔑 Kredensial Login Demo

Sistem ini memiliki dua akun demo siap pakai:

| Role | Username | Password | Hak Akses |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin` | `admin123` | Akses penuh seluruh fitur & master data |
| **Operator** | `operator` | `operator123` | Akses operasional transaksi & riwayat |

---

## Fitur yang Diimplementasikan

- Login
- Master Barang
- Master Gudang
- Master Pelanggan
- Barang Masuk
- Penjualan
- Transfer Gudang
- Dashboard
- Laporan
- Export CSV

---

## Struktur Project

frontend/

backend/

database/

README.md

---

## Workflow Transaksi

Barang Masuk
→ Draft
→ Diproses
→ Selesai

Penjualan
→ Draft
→ Diproses
→ Dikirim
→ Selesai

Transfer Gudang
→ Draft
→ Diproses
→ Dikirim
→ Diterima Gudang Tujuan
→ Selesai

Selama transaksi belum mencapai status pengiriman, transaksi masih dapat dibatalkan.

---

## CATATAN

Karena keterbatasan waktu selama technical test, terdapat beberapa penyempurnaan yang belum bisa diimplementasikan diantaranya

- Unit Test
- User & Role Management
- Notifikasi