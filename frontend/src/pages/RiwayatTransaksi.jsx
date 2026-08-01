import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Modal from '../components/Modal';
import Pagination from '../components/Pagination';
import {
  History,
  Search,
  RefreshCw,
  Eye,
  XCircle,
  ArrowDownLeft,
  ArrowUpRight,
  ArrowRightLeft,
  AlertTriangle,
  CheckCircle2,
  Clock,
  PackageCheck,
  Truck,
  Play,
  Lock,
  UserCheck,
} from 'lucide-react';

const RiwayatTransaksi = () => {
  const [transactions, setTransactions] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [status, setStatus] = useState('');
  const [warehouseId, setWarehouseId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const [selectedTx, setSelectedTx] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);

  const [cancelReason, setCancelReason] = useState('');
  const [cancelLoading, setCancelLoading] = useState(false);
  const [cancelError, setCancelError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        search,
        type,
        status,
        warehouseId,
        startDate,
        endDate,
      }).toString();

      const [txRes, wRes] = await Promise.all([
        api.get(`/transactions?${queryParams}`),
        api.get('/warehouses'),
      ]);

      setTransactions(txRes.data);
      setWarehouses(wRes.data);
    } catch (err) {
      console.error('Fetch transactions error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setCurrentPage(1);
    fetchTransactions();
  }, [search, type, status, warehouseId, startDate, endDate]);

  const handleOpenDetail = (tx) => {
    setSelectedTx(tx);
    setIsDetailModalOpen(true);
  };

  const handleOpenCancel = (tx) => {
    setSelectedTx(tx);
    setCancelReason('');
    setCancelError('');
    setIsCancelModalOpen(true);
  };

  const handleUpdateStatus = async (tx, nextStatus) => {
    const statusLabels = {
      PROCESSING: 'Di Proses',
      SHIPPED: 'Di Kirim',
      COMPLETED: 'Selesai',
    };

    if (!window.confirm(`Ubah status transaksi #${tx.invoiceNumber} menjadi '${statusLabels[nextStatus]}'?`)) return;

    setActionLoading(true);
    try {
      const res = await api.patch(`/transactions/${tx.id}/status`, {
        nextStatus,
        notes: `Status diubah ke ${statusLabels[nextStatus]}`,
      });
      alert(res.data.message);
      fetchTransactions();
      if (selectedTx && selectedTx.id === tx.id) {
        setSelectedTx(res.data.transaction);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal mengubah status transaksi.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmCancel = async (e) => {
    e.preventDefault();
    if (!cancelReason.trim()) {
      setCancelError('Alasan pembatalan transaksi wajib diisi.');
      return;
    }

    setCancelLoading(true);
    setCancelError('');
    try {
      const res = await api.post(`/transactions/${selectedTx.id}/cancel`, {
        reason: cancelReason.trim(),
      });
      alert(res.data.message);
      setIsCancelModalOpen(false);
      fetchTransactions();
    } catch (err) {
      setCancelError(err.response?.data?.message || 'Gagal membatalkan transaksi.');
    } finally {
      setCancelLoading(false);
    }
  };

  const formatIDR = (val) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  const renderStatusBadge = (s) => {
    switch (s) {
      case 'PENDING':
        return <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-amber-100 text-amber-800 border border-amber-200 inline-flex items-center gap-1"><Clock className="w-3 h-3" /> Baru</span>;
      case 'PROCESSING':
        return <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-blue-100 text-[#1E3A8A] border border-blue-200 inline-flex items-center gap-1"><Play className="w-3 h-3" /> Di Proses</span>;
      case 'SHIPPED':
        return <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-purple-100 text-purple-800 border border-purple-200 inline-flex items-center gap-1"><Truck className="w-3 h-3" /> Di Kirim</span>;
      case 'COMPLETED':
        return <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-emerald-100 text-emerald-800 border border-emerald-200 inline-flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Selesai</span>;
      case 'CANCELLED':
        return <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-rose-100 text-rose-800 border border-rose-200 inline-flex items-center gap-1"><XCircle className="w-3 h-3" /> Dibatalkan</span>;
      default:
        return <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-gray-100 text-gray-700">{s}</span>;
    }
  };

  const totalPages = Math.ceil(transactions.length / itemsPerPage) || 1;
  const paginatedTransactions = transactions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#0F172A]">Riwayat & Processing Transaksi</h2>
          <p className="text-xs text-[#64748B]">Riwayat transaksi dan kontrol status transaksi</p>
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-3">
          <div className="md:col-span-2 relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari No. Invoice / Catatan..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#0F172A] focus:border-[#1E3A8A] focus:bg-[#FFFFFF] focus:outline-none"
            />
          </div>

          <div>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#0F172A] focus:border-[#1E3A8A] focus:bg-[#FFFFFF] focus:outline-none"
            >
              <option value="">Semua Jenis</option>
              <option value="IN">Barang Masuk</option>
              <option value="SALE">Penjualan</option>
              <option value="TRANSFER">Transfer Gudang</option>
            </select>
          </div>

          <div>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#0F172A] focus:border-[#1E3A8A] focus:bg-[#FFFFFF] focus:outline-none"
            >
              <option value="">Semua Status</option>
              <option value="PENDING">Baru</option>
              <option value="PROCESSING">Di Proses</option>
              <option value="SHIPPED">Di Kirim</option>
              <option value="COMPLETED">Selesai</option>
              <option value="CANCELLED">Dibatalkan</option>
            </select>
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

          <div className="flex items-center gap-1">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-1/2 px-2 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-[10px] text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
            />
            <span className="text-[#64748B] text-xs">-</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-1/2 px-2 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-[10px] text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-[#0F172A]">
            <thead className="bg-[#F8FAFC] text-[#64748B] text-xs uppercase border-b border-[#E2E8F0]">
              <tr>
                <th className="px-4 py-3.5">No. Invoice / Tgl</th>
                <th className="px-4 py-3.5">Tipe Transaksi</th>
                <th className="px-4 py-3.5">Gudang / Pelanggan</th>
                <th className="px-4 py-3.5 text-center">Operator</th>
                <th className="px-4 py-3.5 text-right">Total Nominal</th>
                <th className="px-4 py-3.5 text-center">Tahap Status</th>
                <th className="px-4 py-3.5 text-center">Update Process</th>
                <th className="px-4 py-3.5 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {loading ? (
                <tr>
                  <td colSpan="8" className="text-center py-10 text-[#64748B] text-xs">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-[#1E3A8A]" />
                    Memuat riwayat transaksi...
                  </td>
                </tr>
              ) : paginatedTransactions.length > 0 ? (
                paginatedTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-mono text-xs font-bold text-[#0F172A]">{tx.invoiceNumber}</p>
                      <p className="text-[10px] text-[#64748B]">{new Date(tx.date).toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric' })}</p>
                    </td>

                    <td className="px-4 py-3 text-xs">
                      {tx.type === 'IN' && (
                        <span className="px-2 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold inline-flex items-center gap-1">
                          <ArrowDownLeft className="w-3.5 h-3.5" /> Barang Masuk
                        </span>
                      )}
                      {tx.type === 'SALE' && (
                        <span className="px-2 py-1 rounded-lg bg-blue-50 text-[#1E3A8A] border border-blue-200 font-bold inline-flex items-center gap-1">
                          <ArrowUpRight className="w-3.5 h-3.5" /> Penjualan
                        </span>
                      )}
                      {tx.type === 'TRANSFER' && (
                        <span className="px-2 py-1 rounded-lg bg-purple-50 text-purple-800 border border-purple-200 font-bold inline-flex items-center gap-1">
                          <ArrowRightLeft className="w-3.5 h-3.5" /> Transfer Gudang
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3 text-xs text-[#0F172A]">
                      {tx.type === 'IN' && <span>Ke: <strong>{tx.destinationWarehouse?.name}</strong></span>}
                      {tx.type === 'SALE' && (
                        <div>
                          <p>Dari: <strong>{tx.sourceWarehouse?.name}</strong></p>
                          <p className="text-[10px] text-[#64748B]">Kepada: {tx.customer?.name || 'Pelanggan Cash'}</p>
                        </div>
                      )}
                      {tx.type === 'TRANSFER' && (
                        <span>{tx.sourceWarehouse?.name} &rarr; {tx.destinationWarehouse?.name}</span>
                      )}
                    </td>

                    <td className="px-4 py-3 text-center text-xs text-[#64748B] font-medium">
                      {tx.user?.name || tx.user?.username}
                    </td>

                    <td className="px-4 py-3 text-right font-mono text-xs font-bold text-[#0F172A]">
                      {formatIDR(tx.totalAmount)}
                    </td>

                    <td className="px-4 py-3 text-center">
                      {renderStatusBadge(tx.status)}
                    </td>

                    <td className="px-4 py-3 text-center">
                      {tx.status === 'PENDING' && (
                        <button
                          onClick={() => handleUpdateStatus(tx, 'PROCESSING')}
                          disabled={actionLoading}
                          className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold shadow-xs flex items-center gap-1 mx-auto transition-all"
                        >
                          <Play className="w-3 h-3" /> Proses
                        </button>
                      )}
                      {tx.status === 'PROCESSING' && (
                        <button
                          onClick={() => handleUpdateStatus(tx, 'SHIPPED')}
                          disabled={actionLoading}
                          className="px-2.5 py-1 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-[11px] font-bold shadow-xs flex items-center gap-1 mx-auto transition-all"
                        >
                          <Truck className="w-3 h-3" /> Kirim
                        </button>
                      )}
                      {tx.status === 'SHIPPED' && (
                        <button
                          onClick={() => handleUpdateStatus(tx, 'COMPLETED')}
                          disabled={actionLoading}
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold shadow-xs flex items-center gap-1 mx-auto transition-all"
                        >
                          <PackageCheck className="w-3 h-3" /> Selesaikan
                        </button>
                      )}
                      {(tx.status === 'COMPLETED' || tx.status === 'CANCELLED') && (
                        <span className="text-[11px] text-[#64748B] italic">Finalized</span>
                      )}
                    </td>

                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => handleOpenDetail(tx)}
                          className="p-1.5 rounded-lg bg-[#F8FAFC] hover:bg-blue-50 text-[#1E3A8A] transition-all border border-[#E2E8F0]"
                          title="Lihat Detail Transaksi & Audit History"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        {(tx.status === 'PENDING' || tx.status === 'PROCESSING') ? (
                          <button
                            onClick={() => handleOpenCancel(tx)}
                            className="p-1.5 rounded-lg bg-[#F8FAFC] hover:bg-rose-50 text-rose-700 transition-all border border-[#E2E8F0]"
                            title="Batalkan Transaksi"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        ) : (
                          <span
                            className="p-1.5 rounded-lg bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200"
                            title={tx.status === 'SHIPPED' ? 'Tidak dapat dibatalkan pada tahap Pengiriman' : 'Transaksi sudah Selesai/Dibatalkan'}
                          >
                            <Lock className="w-4 h-4 opacity-40" />
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="text-center py-10 text-[#64748B] text-xs">
                    Tidak ada riwayat transaksi.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={transactions.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={(newSize) => {
            setItemsPerPage(newSize);
            setCurrentPage(1);
          }}
        />
      </div>

      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title={`Rincian Transaksi #${selectedTx?.invoiceNumber || ''}`}
        maxWidth="max-w-3xl"
      >
        <div className="space-y-6">
          <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <p className="text-xs font-extrabold text-[#0F172A] uppercase tracking-wider mb-3 text-center">Status Alur Transaksi</p>
            <div className="flex items-center justify-between relative px-4">
              <div className={`flex flex-col items-center z-10 ${selectedTx?.status === 'CANCELLED' ? 'opacity-40' : ''}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${['PENDING', 'PROCESSING', 'SHIPPED', 'COMPLETED'].includes(selectedTx?.status)
                  ? 'bg-[#1E3A8A] text-white shadow'
                  : 'bg-gray-200 text-gray-500'
                  }`}>
                  1
                </div>
                <span className="text-[11px] font-bold mt-1 text-[#0F172A]">Baru</span>
              </div>

              <div className={`flex flex-col items-center z-10 ${selectedTx?.status === 'CANCELLED' ? 'opacity-40' : ''}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${['PROCESSING', 'SHIPPED', 'COMPLETED'].includes(selectedTx?.status)
                  ? 'bg-blue-600 text-white shadow'
                  : 'bg-gray-200 text-gray-500'
                  }`}>
                  2
                </div>
                <span className="text-[11px] font-bold mt-1 text-[#0F172A]">Di Proses</span>
              </div>

              <div className={`flex flex-col items-center z-10 ${selectedTx?.status === 'CANCELLED' ? 'opacity-40' : ''}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${['SHIPPED', 'COMPLETED'].includes(selectedTx?.status)
                  ? 'bg-purple-600 text-white shadow'
                  : 'bg-gray-200 text-gray-500'
                  }`}>
                  3
                </div>
                <span className="text-[11px] font-bold mt-1 text-[#0F172A]">Di Kirim</span>
              </div>

              <div className={`flex flex-col items-center z-10 ${selectedTx?.status === 'CANCELLED' ? 'opacity-40' : ''}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${selectedTx?.status === 'COMPLETED'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'bg-gray-200 text-gray-500'
                  }`}>
                  4
                </div>
                <span className="text-[11px] font-bold mt-1 text-[#0F172A]">Selesai</span>
              </div>
            </div>
          </div>

          {selectedTx?.status === 'CANCELLED' && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs space-y-1">
              <p className="font-bold flex items-center gap-1 text-rose-700">
                <AlertTriangle className="w-4 h-4" /> Transaksi Dibatalkan
              </p>
              <p>Dibatalkan pada: <strong>{new Date(selectedTx.cancelledAt).toLocaleString('id-ID')}</strong> oleh <strong>{selectedTx.cancelledByUser?.name}</strong></p>
              <p>Alasan: <em>"{selectedTx.cancelledReason}"</em></p>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <div>
              <p className="text-[#64748B] uppercase font-bold">Jenis</p>
              <p className="font-extrabold text-[#0F172A]">{selectedTx?.type}</p>
            </div>
            <div>
              <p className="text-[#64748B] uppercase font-bold">Tanggal</p>
              <p className="font-bold text-[#0F172A]">{selectedTx && new Date(selectedTx.date).toLocaleDateString('id-ID')}</p>
            </div>
            <div>
              <p className="text-[#64748B] uppercase font-bold">Dibuat Oleh</p>
              <p className="font-bold text-[#0F172A]">{selectedTx?.user?.name}</p>
            </div>
            <div>
              <p className="text-[#64748B] uppercase font-bold">Total Nominal</p>
              <p className="font-bold text-[#1E3A8A] font-mono">{formatIDR(selectedTx?.totalAmount)}</p>
            </div>
          </div>

          <div>
            <h4 className="font-extrabold text-[#0F172A] text-xs uppercase tracking-wider mb-2">Item Barang</h4>
            <table className="w-full text-left text-xs text-[#0F172A]">
              <thead className="bg-[#F8FAFC] text-[#64748B] uppercase border-b border-[#E2E8F0]">
                <tr>
                  <th className="px-3 py-2">Barang</th>
                  <th className="px-3 py-2 text-center">Qty</th>
                  <th className="px-3 py-2 text-right">Harga Satuan</th>
                  <th className="px-3 py-2 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {selectedTx?.items?.map((item) => (
                  <tr key={item.id}>
                    <td className="px-3 py-2">
                      <p className="font-bold text-[#0F172A]">{item.product?.name}</p>
                      <p className="text-[10px] text-[#1E3A8A] font-mono">{item.product?.sku}</p>
                    </td>
                    <td className="px-3 py-2 text-center font-bold text-[#0F172A]">{item.quantity} {item.product?.unit?.name}</td>
                    <td className="px-3 py-2 text-right font-mono">{formatIDR(item.price)}</td>
                    <td className="px-3 py-2 text-right font-mono font-bold text-[#1E3A8A]">{formatIDR(item.subtotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pt-3 border-t border-[#E2E8F0]">
            <h4 className="font-extrabold text-[#0F172A] text-xs uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <UserCheck className="w-4 h-4 text-[#1E3A8A]" />
              <span>Audit Trail Riwayat Status</span>
            </h4>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {selectedTx?.history?.length > 0 ? (
                selectedTx.history.map((h) => (
                  <div key={h.id} className="p-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs flex items-center justify-between">
                    <div>
                      <span className="font-bold text-[#0F172A]">{h.user?.name || 'System'}</span>
                      <span className="text-[#64748B] ml-2 font-mono text-[11px]">{h.notes}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-[#1E3A8A]">{h.toStatus}</span>
                      <p className="text-[10px] text-[#64748B]">{new Date(h.createdAt).toLocaleString('id-ID')}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-[#64748B] italic">Belum ada catatan riwayat audit.</p>
              )}
            </div>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={isCancelModalOpen}
        onClose={() => setIsCancelModalOpen(false)}
        title={`Pembatalan Transaksi #${selectedTx?.invoiceNumber || ''}`}
      >
        <form onSubmit={handleConfirmCancel} className="space-y-4">
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
            <p className="font-bold">⚠️ Perhatian Pembatalan:</p>
            <p className="mt-1">
              Pembatalan transaksi hanya diizinkan di tahap <strong>Baru</strong> atau <strong>Di Proses</strong>. Jika transaksi berstatus <em>Di Proses</em>, stok barang akan dikembalikan otomatis. Catatan audit transaksi <strong>TIDAK DIHAPUS</strong> dari sistem.
            </p>
          </div>

          {cancelError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              {cancelError}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#0F172A] mb-1">Alasan Pembatalan (Wajib)</label>
            <textarea
              rows="3"
              required
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Contoh: Kesalahan input item / Pembeli membatalkan pesanan..."
              className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#0F172A] focus:border-rose-500 focus:outline-none"
            ></textarea>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => setIsCancelModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-[#F8FAFC] hover:bg-gray-200 text-xs font-bold text-[#0F172A]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={cancelLoading}
              className="px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-xs font-bold text-white shadow"
            >
              {cancelLoading ? 'Memproses Pembatalan...' : 'Konfirmasi Pembatalan Transaksi'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default RiwayatTransaksi;
