import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import MasterBarang from './pages/MasterBarang';
import MasterGudang from './pages/MasterGudang';
import MasterPelanggan from './pages/MasterPelanggan';
import TransaksiBarangMasuk from './pages/TransaksiBarangMasuk';
import TransaksiPenjualan from './pages/TransaksiPenjualan';
import TransaksiTransfer from './pages/TransaksiTransfer';
import RiwayatTransaksi from './pages/RiwayatTransaksi';
import Laporan from './pages/Laporan';

const ProtectedLayout = ({ children, title, adminOnly = false }) => {
  const { user, loading, isAdmin } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex items-center justify-center text-sm">
        Memuat aplikasi...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (adminOnly && !isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title={title} />
        <main className="p-6 flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedLayout title="Dashboard">
            <Dashboard />
          </ProtectedLayout>
        }
      />

      <Route
        path="/master-barang"
        element={
          <ProtectedLayout title="Master Barang & Katalog" adminOnly>
            <MasterBarang />
          </ProtectedLayout>
        }
      />

      <Route
        path="/master-gudang"
        element={
          <ProtectedLayout title="Master Gudang & Penyimpanan" adminOnly>
            <MasterGudang />
          </ProtectedLayout>
        }
      />

      <Route
        path="/master-pelanggan"
        element={
          <ProtectedLayout title="Master Pelanggan & Kontak" adminOnly>
            <MasterPelanggan />
          </ProtectedLayout>
        }
      />

      <Route
        path="/transaksi/masuk"
        element={
          <ProtectedLayout title="Transaksi Barang Masuk">
            <TransaksiBarangMasuk />
          </ProtectedLayout>
        }
      />

      <Route
        path="/transaksi/penjualan"
        element={
          <ProtectedLayout title="Transaksi Penjualan Barang">
            <TransaksiPenjualan />
          </ProtectedLayout>
        }
      />

      <Route
        path="/transaksi/transfer"
        element={
          <ProtectedLayout title="Transfer Barang Antar Gudang">
            <TransaksiTransfer />
          </ProtectedLayout>
        }
      />

      <Route
        path="/transaksi/riwayat"
        element={
          <ProtectedLayout title="Riwayat Transaksi">
            <RiwayatTransaksi />
          </ProtectedLayout>
        }
      />

      <Route
        path="/laporan"
        element={
          <ProtectedLayout title="Laporan">
            <Laporan />
          </ProtectedLayout>
        }
      />

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;
