import React, { useState, useEffect } from 'react';
import api from '../services/api';
import StatCard from '../components/StatCard';
import {
  Package,
  Warehouse,
  Users,
  TrendingUp,
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  ArrowRightLeft,
  RefreshCw,
} from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/dashboard');
      setStats(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal mengambil data dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const formatIDR = (val) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex items-center gap-3 text-[#64748B]">
          <RefreshCw className="w-5 h-5 animate-spin text-[#1E3A8A]" />
          <span>Memuat data dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-3xl bg-[#1E3A8A] text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10">
          <h2 className="text-2xl font-extrabold tracking-tight">Selamat Datang di StockHawk</h2>
          <p className="text-sm text-blue-100/90 mt-1">
            Ringkasan status stok barang, managemen gudang, dan transaksi hari ini.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Total Barang Aktif"
          value={stats?.totalBarang || 0}
          subtitle="SKU terdaftar aktif"
          icon={Package}
          color="blue"
        />
        <StatCard
          title="Total Gudang"
          value={stats?.totalGudang || 0}
          subtitle="Lokasi penyimpanan"
          icon={Warehouse}
          color="purple"
        />
        <StatCard
          title="Total Pelanggan"
          value={stats?.totalPelanggan || 0}
          subtitle="Mitra & Konsumen"
          icon={Users}
          color="amber"
        />
        <StatCard
          title="Penjualan Hari Ini"
          value={formatIDR(stats?.penjualanHariIni?.totalAmount)}
          subtitle={`${stats?.penjualanHariIni?.count || 0} Transaksi Selesai`}
          icon={TrendingUp}
          color="emerald"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-6 rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div>
                <h3 className="font-extrabold text-[#0F172A] text-base">Barang Stok Terendah</h3>
                <p className="text-xs text-[#64748B]">Peringatan item yang perlu segera diperbarui stoknya</p>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-[#0F172A]">
              <thead className="bg-[#F8FAFC] text-[#64748B] text-xs uppercase border-b border-[#E2E8F0]">
                <tr>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">Nama Barang</th>
                  <th className="px-4 py-3">Kategori</th>
                  <th className="px-4 py-3 text-center">Batas Min</th>
                  <th className="px-4 py-3 text-right">Total Stok</th>
                  <th className="px-4 py-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {stats?.barangStokTerendah?.length > 0 ? (
                  stats.barangStokTerendah.map((item) => (
                    <tr key={item.id} className="hover:bg-[#F8FAFC] transition-colors">
                      <td className="px-4 py-3 font-mono text-xs font-bold text-[#1E3A8A]">{item.sku}</td>
                      <td className="px-4 py-3 font-bold text-[#0F172A]">{item.name}</td>
                      <td className="px-4 py-3 text-xs text-[#64748B]">{item.category}</td>
                      <td className="px-4 py-3 text-center text-xs font-medium text-[#64748B]">{item.minStock} {item.unit}</td>
                      <td className="px-4 py-3 text-right font-extrabold text-[#0F172A]">{item.totalStock} {item.unit}</td>
                      <td className="px-4 py-3 text-center">
                        {item.totalStock <= 0 ? (
                          <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-rose-100 text-rose-700 border border-rose-200">Habis</span>
                        ) : item.totalStock <= item.minStock ? (
                          <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-amber-100 text-amber-700 border border-amber-200">Menipis</span>
                        ) : (
                          <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-blue-100 text-[#1E3A8A] border border-blue-200">Cukup</span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="text-center py-6 text-[#64748B] text-xs">
                      Semua stok barang dalam kondisi aman.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] shadow-xs space-y-4">
          <h3 className="font-extrabold text-[#0F172A] text-base">Aktivitas Terakhir</h3>
          <div className="space-y-3">
            {stats?.recentTransactions?.length > 0 ? (
              stats.recentTransactions.map((tx) => (
                <div key={tx.id} className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg border ${tx.type === 'IN' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                      tx.type === 'SALE' ? 'bg-blue-50 text-[#1E3A8A] border-blue-200' :
                        'bg-purple-50 text-purple-700 border-purple-200'
                      }`}>
                      {tx.type === 'IN' && <ArrowDownLeft className="w-4 h-4" />}
                      {tx.type === 'SALE' && <ArrowUpRight className="w-4 h-4" />}
                      {tx.type === 'TRANSFER' && <ArrowRightLeft className="w-4 h-4" />}
                    </div>
                    <div>
                      <p className="font-bold text-[#0F172A] font-mono">{tx.invoiceNumber}</p>
                      <p className="text-[10px] text-[#64748B]">
                        {tx.type === 'IN' ? 'Barang Masuk' : tx.type === 'SALE' ? 'Penjualan' : 'Transfer Gudang'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-[#0F172A]">{formatIDR(tx.totalAmount)}</p>
                    <span className={`text-[10px] font-bold ${tx.status === 'COMPLETED' ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {tx.status === 'COMPLETED' ? 'Selesai' : 'Dibatalkan'}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center py-6 text-[#64748B] text-xs">Belum ada transaksi recorded.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
