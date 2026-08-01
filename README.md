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

Draft
→ Diproses
→ Selesai

Penjualan

Draft
→ Diproses
→ Dikirim
→ Selesai

Transfer Gudang

Draft
→ Diproses
→ Dikirim
→ Diterima Gudang Tujuan
→ Selesai

Selama transaksi belum mencapai status pengiriman, transaksi masih dapat dibatalkan.

---

## 📡 API Endpoints

Base URL: `http://localhost:5001/api`

> 🔒 = Memerlukan JWT Token (`Authorization: Bearer <token>`)  
> 👑 = Khusus role **ADMIN**

---

### 🔐 Authentication

| Method | Endpoint | Auth | Deskripsi |
|:---|:---|:---:|:---|
| `POST` | `/auth/login` | — | Login, mendapatkan JWT token |
| `GET` | `/auth/me` | 🔒 | Mendapatkan data user yang sedang login |

---

### 📦 Barang (Products)

| Method | Endpoint | Auth | Deskripsi |
|:---|:---|:---:|:---|
| `GET` | `/products` | 🔒 | Daftar semua barang (support filter `isActive`, `warehouseId`) |
| `GET` | `/products/:id` | 🔒 | Detail barang berdasarkan ID |
| `POST` | `/products` | 🔒👑 | Tambah barang baru |
| `PUT` | `/products/:id` | 🔒👑 | Update data barang |
| `DELETE` | `/products/:id` | 🔒👑 | Nonaktifkan / hapus barang |

---

### 🏭 Gudang (Warehouses)

| Method | Endpoint | Auth | Deskripsi |
|:---|:---|:---:|:---|
| `GET` | `/warehouses` | 🔒 | Daftar semua gudang (support filter `isActive`) |
| `GET` | `/warehouses/:id` | 🔒 | Detail gudang beserta stok per barang |
| `POST` | `/warehouses` | 🔒👑 | Tambah gudang baru |
| `PUT` | `/warehouses/:id` | 🔒👑 | Update data gudang |
| `PATCH` | `/warehouses/:id/toggle-status` | 🔒👑 | Aktifkan / nonaktifkan gudang |
| `DELETE` | `/warehouses/:id` | 🔒👑 | Hapus gudang |

---

### 👥 Pelanggan (Customers)

| Method | Endpoint | Auth | Deskripsi |
|:---|:---|:---:|:---|
| `GET` | `/customers` | 🔒 | Daftar semua pelanggan |
| `GET` | `/customers/:id` | 🔒 | Detail pelanggan |
| `POST` | `/customers` | 🔒👑 | Tambah pelanggan baru |
| `PUT` | `/customers/:id` | 🔒👑 | Update data pelanggan |
| `DELETE` | `/customers/:id` | 🔒👑 | Hapus pelanggan |

---

### 🗂️ Kategori (Categories)

| Method | Endpoint | Auth | Deskripsi |
|:---|:---|:---:|:---|
| `GET` | `/categories` | 🔒 | Daftar semua kategori |
| `POST` | `/categories` | 🔒👑 | Tambah kategori baru |
| `PUT` | `/categories/:id` | 🔒👑 | Update kategori |
| `DELETE` | `/categories/:id` | 🔒👑 | Hapus kategori |

---

### 📏 Satuan (Units)

| Method | Endpoint | Auth | Deskripsi |
|:---|:---|:---:|:---|
| `GET` | `/units` | 🔒 | Daftar semua satuan |
| `POST` | `/units` | 🔒👑 | Tambah satuan baru |
| `PUT` | `/units/:id` | 🔒👑 | Update satuan |
| `DELETE` | `/units/:id` | 🔒👑 | Hapus satuan |

---

### 🔄 Transaksi (Transactions)

| Method | Endpoint | Auth | Deskripsi |
|:---|:---|:---:|:---|
| `GET` | `/transactions` | 🔒 | Daftar transaksi (filter: `type`, `status`, `startDate`, `endDate`, `warehouseId`, `search`) |
| `GET` | `/transactions/:id` | 🔒 | Detail transaksi beserta item & riwayat status |
| `POST` | `/transactions/in` | 🔒 | Buat transaksi Barang Masuk |
| `POST` | `/transactions/sale` | 🔒 | Buat transaksi Penjualan (`saleType`: `DIRECT` \| `DELIVERY`) |
| `POST` | `/transactions/transfer` | 🔒 | Buat transaksi Transfer Gudang |
| `PUT` | `/transactions/:id` | 🔒 | Edit header transaksi (hanya status `PENDING`) |
| `PATCH` | `/transactions/:id/status` | 🔒 | Update status transaksi (sesuai alur per tipe) |
| `POST` | `/transactions/:id/cancel` | 🔒 | Batalkan transaksi |

#### Alur Status per Tipe Transaksi

| Tipe | Alur Status |
|:---|:---|
| Barang Masuk | `PENDING` → `PROCESSING` → `COMPLETED` |
| Penjualan Langsung | `PENDING` → `PROCESSING` → `COMPLETED` |
| Penjualan Delivery | `PENDING` → `PROCESSING` → `SHIPPED` → `COMPLETED` |
| Transfer Gudang | `PENDING` → `PROCESSING` → `SHIPPED` → `RECEIVED` → `COMPLETED` |

---

### 📊 Dashboard

| Method | Endpoint | Auth | Deskripsi |
|:---|:---|:---:|:---|
| `GET` | `/dashboard` | 🔒 | Statistik ringkasan: total barang, gudang, pelanggan, penjualan hari ini, stok rendah, & transaksi terbaru |

---

### 📋 Laporan (Reports)

| Method | Endpoint | Auth | Deskripsi |
|:---|:---|:---:|:---|
| `GET` | `/reports/stok` | 🔒 | Laporan stok barang per gudang |
| `GET` | `/reports/masuk` | 🔒 | Laporan riwayat barang masuk |
| `GET` | `/reports/penjualan` | 🔒 | Laporan riwayat penjualan |
| `GET` | `/reports/export/:reportType` | 🔒 | Export laporan ke CSV (`stok` \| `masuk` \| `penjualan`) |

---

## CATATAN

Karena keterbatasan waktu selama technical test, terdapat beberapa penyempurnaan yang belum bisa diimplementasikan diantaranya

- Unit Test
- User & Role Management
- Notifikasi
- Workflow Status