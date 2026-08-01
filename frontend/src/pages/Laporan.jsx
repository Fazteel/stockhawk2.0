import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Pagination from '../components/Pagination';
import {
  Download,
  Filter,
  Search,
  RefreshCw,
  Package,
  ArrowDownLeft,
  ArrowUpRight,
} from 'lucide-react';

const Laporan = () => {
  const [activeTab, setActiveTab] = useState('stok');
  const [warehouses, setWarehouses] = useState([]);
  const [categories, setCategories] = useState([]);

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [warehouseId, setWarehouseId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [stockFilter, setStockFilter] = useState('');
  const [search, setSearch] = useState('');

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const [reportData, setReportData] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchMeta = async () => {
      try {
        const [wRes, cRes] = await Promise.all([
          api.get('/warehouses'),
          api.get('/categories'),
        ]);
        setWarehouses(wRes.data);
        setCategories(cRes.data);
      } catch (err) {
        console.error('Fetch meta error:', err);
      }
    };
    fetchMeta();
  }, []);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        startDate,
        endDate,
        warehouseId,
        categoryId,
        stockFilter,
        search,
      }).toString();

      let endpoint = '/reports/stok';
      if (activeTab === 'masuk') endpoint = '/reports/masuk';
      if (activeTab === 'penjualan') endpoint = '/reports/penjualan';

      const res = await api.get(`${endpoint}?${params}`);
      setReportData(res.data);
    } catch (err) {
      console.error('Fetch report error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setCurrentPage(1);
    fetchReport();
  }, [activeTab, startDate, endDate, warehouseId, categoryId, stockFilter, search]);

  const [exporting, setExporting] = useState(false);

  const handleExportCSV = async () => {
    setExporting(true);
    try {
      const params = new URLSearchParams({
        startDate,
        endDate,
        warehouseId,
        categoryId,
        stockFilter,
        search,
      }).toString();

      const response = await api.get(`/reports/export/${activeTab}?${params}`, {
        responseType: 'blob',
      });

      const blob = new Blob([response.data], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `laporan-${activeTab}-${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert('Gagal mengunduh file laporan CSV.');
    } finally {
      setExporting(false);
    }
  };

  const formatIDR = (val) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  const totalPages = Math.ceil(reportData.length / itemsPerPage) || 1;
  const paginatedReportData = reportData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#0F172A]">Laporan & Analitik Inventory</h2>
          <p className="text-xs text-[#64748B]">Ekspor dan rekapitulasi data stok, mutasi barang masuk, serta penjualan</p>
        </div>

        <button
          onClick={handleExportCSV}
          disabled={exporting || reportData.length === 0}
          className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-2 shadow transition-all disabled:opacity-50"
        >
          <Download className="w-4 h-4" />
          <span>{exporting ? 'Mengunduh...' : 'Ekspor Laporan CSV'}</span>
        </button>
      </div>

      <div className="flex items-center gap-2 border-b border-[#E2E8F0] pb-3 overflow-x-auto">
        <button
          onClick={() => setActiveTab('stok')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${activeTab === 'stok'
              ? 'bg-[#1E3A8A] text-white shadow'
              : 'bg-[#FFFFFF] text-[#64748B] hover:text-[#0F172A] border border-[#E2E8F0]'
            }`}
        >
          <Package className="w-4 h-4" />
          <span>Laporan Stok Barang</span>
        </button>

        <button
          onClick={() => setActiveTab('masuk')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${activeTab === 'masuk'
              ? 'bg-emerald-700 text-white shadow'
              : 'bg-[#FFFFFF] text-[#64748B] hover:text-[#0F172A] border border-[#E2E8F0]'
            }`}
        >
          <ArrowDownLeft className="w-4 h-4" />
          <span>Laporan Barang Masuk</span>
        </button>

        <button
          onClick={() => setActiveTab('penjualan')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${activeTab === 'penjualan'
              ? 'bg-[#1D4ED8] text-white shadow'
              : 'bg-[#FFFFFF] text-[#64748B] hover:text-[#0F172A] border border-[#E2E8F0]'
            }`}
        >
          <ArrowUpRight className="w-4 h-4" />
          <span>Laporan Penjualan</span>
        </button>
      </div>

      <div className="p-4 rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-[#64748B] uppercase tracking-wider mb-1">
          <Filter className="w-3.5 h-3.5 text-[#1E3A8A]" />
          <span>Filter Laporan:</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kata kunci..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#0F172A] focus:border-[#1E3A8A] focus:bg-[#FFFFFF] focus:outline-none"
            />
          </div>

          <div>
            <select
              value={warehouseId}
              onChange={(e) => setWarehouseId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#0F172A] focus:border-[#1E3A8A] focus:bg-[#FFFFFF] focus:outline-none"
            >
              <option value="">Semua Gudang</option>
              {warehouses.map((w) => (
                <option key={w.id} value={w.id}>{w.name}</option>
              ))}
            </select>
          </div>

          {activeTab === 'stok' ? (
            <>
              <div>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#0F172A] focus:border-[#1E3A8A] focus:bg-[#FFFFFF] focus:outline-none"
                >
                  <option value="">Semua Kategori</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <select
                  value={stockFilter}
                  onChange={(e) => setStockFilter(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#0F172A] focus:border-[#1E3A8A] focus:bg-[#FFFFFF] focus:outline-none"
                >
                  <option value="">Semua Status Stok</option>
                  <option value="available">Tersedia ({'>'} 0)</option>
                  <option value="low">Stok Menipis (&le; Min)</option>
                  <option value="out">Stok Habis (= 0)</option>
                </select>
              </div>
            </>
          ) : (
            <div className="col-span-2 flex items-center gap-2">
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-1/2 px-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
              />
              <span className="text-[#64748B] text-xs">-</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-1/2 px-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
              />
            </div>
          )}
        </div>
      </div>

      <div className="rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-12 text-center text-[#64748B] text-xs">
            <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-[#1E3A8A]" />
            Mengkompilasi laporan data...
          </div>
        ) : activeTab === 'stok' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-[#0F172A]">
              <thead className="bg-[#F8FAFC] text-[#64748B] text-xs uppercase border-b border-[#E2E8F0]">
                <tr>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">Nama Barang</th>
                  <th className="px-4 py-3">Kategori</th>
                  <th className="px-4 py-3 text-right">Harga Pokok</th>
                  <th className="px-4 py-3 text-right">Harga Jual</th>
                  <th className="px-4 py-3 text-center">Total Stok</th>
                  <th className="px-4 py-3 text-right">Nilai Aset (Pokok)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {paginatedReportData.length > 0 ? (
                  paginatedReportData.map((item) => (
                    <tr key={item.id} className="hover:bg-[#F8FAFC] transition-colors">
                      <td className="px-4 py-3 font-mono text-xs font-bold text-[#1E3A8A]">{item.sku}</td>
                      <td className="px-4 py-3 font-bold text-[#0F172A]">{item.name}</td>
                      <td className="px-4 py-3 text-xs text-[#64748B]">{item.category}</td>
                      <td className="px-4 py-3 text-right text-xs font-mono">{formatIDR(item.costPrice)}</td>
                      <td className="px-4 py-3 text-right text-xs font-mono text-emerald-700 font-bold">{formatIDR(item.sellingPrice)}</td>
                      <td className="px-4 py-3 text-center font-bold text-[#0F172A]">{item.totalStock} {item.unit}</td>
                      <td className="px-4 py-3 text-right font-mono font-bold text-[#1E3A8A]">{formatIDR(item.totalCostValue)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="text-center py-8 text-[#64748B] text-xs">Data laporan stok kosong.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-[#0F172A]">
              <thead className="bg-[#F8FAFC] text-[#64748B] text-xs uppercase border-b border-[#E2E8F0]">
                <tr>
                  <th className="px-4 py-3">No. Invoice</th>
                  <th className="px-4 py-3">Tanggal</th>
                  <th className="px-4 py-3">{activeTab === 'penjualan' ? 'Gudang Asal' : 'Gudang Tujuan'}</th>
                  <th className="px-4 py-3">{activeTab === 'penjualan' ? 'Pelanggan' : 'Operator'}</th>
                  <th className="px-4 py-3">Rincian Items</th>
                  <th className="px-4 py-3 text-right">Total Nominal</th>
                  <th className="px-4 py-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {paginatedReportData.length > 0 ? (
                  paginatedReportData.map((tx) => (
                    <tr key={tx.id} className="hover:bg-[#F8FAFC] transition-colors">
                      <td className="px-4 py-3 font-mono text-xs font-bold text-[#0F172A]">{tx.invoiceNumber}</td>
                      <td className="px-4 py-3 text-xs text-[#64748B]">{new Date(tx.date).toLocaleDateString('id-ID')}</td>
                      <td className="px-4 py-3 text-xs text-[#0F172A]">
                        {activeTab === 'penjualan' ? tx.sourceWarehouse?.name : tx.destinationWarehouse?.name}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#0F172A]">
                        {activeTab === 'penjualan' ? (tx.customer?.name || 'Pelanggan Cash') : tx.user?.name}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#64748B] max-w-xs truncate">
                        {tx.items?.map((i) => `${i.product?.name} (${i.quantity})`).join(', ')}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-bold text-[#1E3A8A]">{formatIDR(tx.totalAmount)}</td>
                      <td className="px-4 py-3 text-center">
                        <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${tx.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                          {tx.status === 'COMPLETED' ? 'Selesai' : 'Dibatalkan'}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="text-center py-8 text-[#64748B] text-xs">Data transaksi tidak ditemukan.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={reportData.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={(newSize) => {
            setItemsPerPage(newSize);
            setCurrentPage(1);
          }}
        />
      </div>
    </div>
  );
};

export default Laporan;
