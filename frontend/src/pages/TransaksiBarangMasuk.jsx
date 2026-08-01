import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Modal from '../components/Modal';
import Pagination from '../components/Pagination';
import {
  ArrowDownLeft,
  Plus,
  Search,
  RefreshCw,
  Eye,
  Edit2,
  XCircle,
  Warehouse,
  Calendar,
  FileText,
  PackageCheck,
  AlertCircle,
  Clock,
  Play,
  Truck,
  CheckCircle2,
  Lock,
  UserCheck,
  AlertTriangle,
  Trash2,
} from 'lucide-react';

const TransaksiBarangMasuk = () => {
  const [transactions, setTransactions] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [warehouseId, setWarehouseId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);

  const [selectedTx, setSelectedTx] = useState(null);

  const [destinationWarehouseId, setDestinationWarehouseId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState([
    { productId: '', quantity: 1, price: 0, subtotal: 0 },
  ]);

  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const [cancelReason, setCancelReason] = useState('');
  const [cancelError, setCancelError] = useState('');
  const [cancelLoading, setCancelLoading] = useState(false);

  const fetchMeta = async () => {
    try {
      const [wRes, pRes] = await Promise.all([
        api.get('/warehouses?isActive=true'),
        api.get('/products?isActive=true'),
      ]);
      setWarehouses(wRes.data);
      if (wRes.data.length > 0) setDestinationWarehouseId(wRes.data[0].id);
      setProducts(pRes.data);
    } catch (err) {
      console.error('Fetch meta error:', err);
    }
  };

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        type: 'IN',
        search,
        status,
        warehouseId,
        startDate,
        endDate,
      }).toString();

      const res = await api.get(`/transactions?${params}`);
      setTransactions(res.data);
    } catch (err) {
      console.error('Fetch incoming transactions error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMeta();
  }, []);

  useEffect(() => {
    fetchTransactions();
  }, [search, status, warehouseId, startDate, endDate]);

  const handleOpenAdd = () => {
    setDate(new Date().toISOString().split('T')[0]);
    setNotes('');
    if (warehouses.length > 0) setDestinationWarehouseId(warehouses[0].id);
    setItems([{ productId: '', quantity: 1, price: 0, subtotal: 0 }]);
    setFormError('');
    setIsAddModalOpen(true);
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...items];
    newItems[index][field] = value;

    if (field === 'productId') {
      const selectedProd = products.find((p) => p.id === parseInt(value));
      if (selectedProd) {
        newItems[index].price = parseFloat(selectedProd.costPrice);
      }
    }

    const q = parseInt(newItems[index].quantity) || 0;
    const p = parseFloat(newItems[index].price) || 0;
    newItems[index].subtotal = q * p;

    setItems(newItems);
  };

  const handleAddItemRow = () => {
    setItems([...items, { productId: '', quantity: 1, price: 0, subtotal: 0 }]);
  };

  const handleRemoveItemRow = (index) => {
    if (items.length === 1) return;
    setItems(items.filter((_, idx) => idx !== index));
  };

  const grandTotal = items.reduce((acc, curr) => acc + (curr.subtotal || 0), 0);

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!destinationWarehouseId) {
      setFormError('Gudang Tujuan wajib dipilih.');
      return;
    }

    if (items.some((i) => !i.productId || i.quantity <= 0)) {
      setFormError('Pastikan semua baris barang telah dipilih dan kuantitas > 0.');
      return;
    }

    setFormLoading(true);
    try {
      const payload = {
        destinationWarehouseId: parseInt(destinationWarehouseId),
        date,
        notes,
        items: items.map((i) => ({
          productId: parseInt(i.productId),
          quantity: parseInt(i.quantity),
          price: parseFloat(i.price),
        })),
      };

      const res = await api.post('/transactions/in', payload);
      alert(res.data.message);
      setIsAddModalOpen(false);
      fetchTransactions();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Gagal menyimpan transaksi barang masuk.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleOpenDetail = (tx) => {
    setSelectedTx(tx);
    setIsDetailModalOpen(true);
  };

  const handleOpenEdit = (tx) => {
    setSelectedTx(tx);
    setNotes(tx.notes || '');
    setDate(tx.date ? new Date(tx.date).toISOString().split('T')[0] : '');
    setFormError('');
    setIsEditModalOpen(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormLoading(true);

    try {
      const res = await api.put(`/transactions/${selectedTx.id}`, {
        notes,
        date,
      });
      alert(res.data.message);
      setIsEditModalOpen(false);
      fetchTransactions();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Gagal mengedit transaksi.');
    } finally {
      setFormLoading(false);
    }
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
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal mengubah status transaksi.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleOpenCancel = (tx) => {
    setSelectedTx(tx);
    setCancelReason('');
    setCancelError('');
    setIsCancelModalOpen(true);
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
        <div className="flex items-center gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-[#0F172A]">Modul Barang Masuk</h2>
            <p className="text-xs text-[#64748B]">Pengelolaan penerimaan pasokan barang baru dan mutasi ke gudang tujuan</p>
          </div>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold flex items-center gap-2 shadow transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Barang Masuk Baru</span>
        </button>
      </div>

      <div className="p-4 rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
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
              <option value="">Semua Gudang Tujuan</option>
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
                <th className="px-4 py-3.5">Gudang Tujuan</th>
                <th className="px-4 py-3.5 text-center">Operator</th>
                <th className="px-4 py-3.5 text-right">Total Nominal</th>
                <th className="px-4 py-3.5 text-center">Status</th>
                <th className="px-4 py-3.5 text-center">Update Process</th>
                <th className="px-4 py-3.5 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {loading ? (
                <tr>
                  <td colSpan="7" className="text-center py-10 text-[#64748B] text-xs">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-emerald-700" />
                    Memuat daftar barang masuk...
                  </td>
                </tr>
              ) : paginatedTransactions.length > 0 ? (
                paginatedTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-mono text-xs font-bold text-[#0F172A]">{tx.invoiceNumber}</p>
                      <p className="text-[10px] text-[#64748B]">{new Date(tx.date).toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric' })}</p>
                    </td>

                    <td className="px-4 py-3 text-xs text-[#0F172A] font-bold">
                      {tx.destinationWarehouse?.name}
                    </td>

                    <td className="px-4 py-3 text-center text-xs text-[#64748B] font-medium">
                      {tx.user?.name}
                    </td>

                    <td className="px-4 py-3 text-right font-mono text-xs font-bold text-emerald-700">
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
                          title="Lihat Detail Transaksi"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        {tx.status === 'PENDING' ? (
                          <button
                            onClick={() => handleOpenEdit(tx)}
                            className="p-1.5 rounded-lg bg-[#F8FAFC] hover:bg-amber-50 text-amber-700 transition-all border border-[#E2E8F0]"
                            title="Edit Transaksi (Status Baru)"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                        ) : (
                          <span className="p-1.5 rounded-lg bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200" title="Edit hanya berlaku saat status Baru">
                            <Edit2 className="w-4 h-4 opacity-30" />
                          </span>
                        )}

                        {(tx.status === 'PENDING' || tx.status === 'PROCESSING') ? (
                          <button
                            onClick={() => handleOpenCancel(tx)}
                            className="p-1.5 rounded-lg bg-[#F8FAFC] hover:bg-rose-50 text-rose-700 transition-all border border-[#E2E8F0]"
                            title="Batalkan Transaksi"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        ) : (
                          <span className="p-1.5 rounded-lg bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200" title="Tidak dapat dibatalkan">
                            <Lock className="w-4 h-4 opacity-30" />
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="text-center py-10 text-[#64748B] text-xs">
                    Tidak ada transaksi barang masuk.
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
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Tambah Barang Masuk Baru"
        maxWidth="max-w-4xl"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-6">
          {formError && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-3">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#0F172A] mb-1">Gudang Tujuan (Penyimpanan)</label>
              <div className="relative">
                <Warehouse className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                <select
                  required
                  value={destinationWarehouseId}
                  onChange={(e) => setDestinationWarehouseId(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#0F172A] focus:border-[#1E3A8A] focus:bg-[#FFFFFF] focus:outline-none"
                >
                  {warehouses.map((w) => (
                    <option key={w.id} value={w.id}>{w.code} - {w.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0F172A] mb-1">Tanggal Transaksi</label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#0F172A] focus:border-[#1E3A8A] focus:bg-[#FFFFFF] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0F172A] mb-1">Catatan / Supplier</label>
              <div className="relative">
                <FileText className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Keterangan transaksi..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#0F172A] focus:border-[#1E3A8A] focus:bg-[#FFFFFF] focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-extrabold text-[#0F172A] uppercase tracking-wider">Daftar Item Barang</h4>
              <button
                type="button"
                onClick={handleAddItemRow}
                className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold border border-emerald-200 flex items-center gap-1.5 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Baris</span>
              </button>
            </div>

            {items.map((row, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                <div className="md:col-span-5">
                  <select
                    required
                    value={row.productId}
                    onChange={(e) => handleItemChange(idx, 'productId', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#FFFFFF] border border-[#E2E8F0] text-xs text-[#0F172A]"
                  >
                    <option value=""> Pilih Barang </option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>[{p.sku}] {p.name}</option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <input
                    type="number"
                    min="1"
                    required
                    value={row.quantity}
                    onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#FFFFFF] border border-[#E2E8F0] text-xs text-[#0F172A] text-center font-bold"
                  />
                </div>

                <div className="md:col-span-2">
                  <input
                    type="number"
                    min="0"
                    required
                    value={row.price}
                    onChange={(e) => handleItemChange(idx, 'price', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#FFFFFF] border border-[#E2E8F0] text-xs text-[#0F172A] text-right font-mono"
                  />
                </div>

                <div className="md:col-span-2 text-right">
                  <p className="text-xs font-bold font-mono text-emerald-700">{formatIDR(row.subtotal)}</p>
                </div>

                <div className="md:col-span-1 text-center">
                  <button
                    type="button"
                    onClick={() => handleRemoveItemRow(idx)}
                    disabled={items.length === 1}
                    className="p-1.5 rounded-lg bg-[#FFFFFF] text-rose-700 border border-[#E2E8F0] disabled:opacity-30"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-900">TOTAL NOMINAL:</span>
            <span className="text-xl font-black text-emerald-700 font-mono">{formatIDR(grandTotal)}</span>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-[#F8FAFC] hover:bg-gray-200 text-xs font-bold text-[#0F172A]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={formLoading}
              className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-xs font-bold text-white shadow"
            >
              {formLoading ? 'Simpan...' : 'Simpan Transaksi Masuk'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title={`Edit Transaksi #${selectedTx?.invoiceNumber || ''}`}
      >
        <form onSubmit={handleEditSubmit} className="space-y-4">
          {formError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              {formError}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#0F172A] mb-1">Tanggal Transaksi</label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#0F172A]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0F172A] mb-1">Catatan / Supplier</label>
            <textarea
              rows="3"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#0F172A]"
            ></textarea>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-[#F8FAFC] hover:bg-gray-200 text-xs font-bold text-[#0F172A]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={formLoading}
              className="px-4 py-2 rounded-xl bg-[#1E3A8A] hover:bg-[#1D4ED8] text-xs font-bold text-white shadow"
            >
              {formLoading ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title={`Rincian Barang Masuk #${selectedTx?.invoiceNumber || ''}`}
        maxWidth="max-w-3xl"
      >
        <div className="space-y-6">
          <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <p className="text-xs font-extrabold text-[#0F172A] uppercase tracking-wider mb-3 text-center">Status Alur Transaksi</p>
            <div className="flex items-center justify-between relative px-4">
              <div className="flex flex-col items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${['PENDING', 'PROCESSING', 'SHIPPED', 'COMPLETED'].includes(selectedTx?.status) ? 'bg-[#1E3A8A] text-white shadow' : 'bg-gray-200'}`}>1</div>
                <span className="text-[11px] font-bold mt-1 text-[#0F172A]">Baru</span>
              </div>
              <div className="flex flex-col items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${['PROCESSING', 'SHIPPED', 'COMPLETED'].includes(selectedTx?.status) ? 'bg-blue-600 text-white shadow' : 'bg-gray-200'}`}>2</div>
                <span className="text-[11px] font-bold mt-1 text-[#0F172A]">Di Proses</span>
              </div>
              <div className="flex flex-col items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${['SHIPPED', 'COMPLETED'].includes(selectedTx?.status) ? 'bg-purple-600 text-white shadow' : 'bg-gray-200'}`}>3</div>
                <span className="text-[11px] font-bold mt-1 text-[#0F172A]">Di Kirim</span>
              </div>
              <div className="flex flex-col items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${selectedTx?.status === 'COMPLETED' ? 'bg-emerald-600 text-white shadow' : 'bg-gray-200'}`}>4</div>
                <span className="text-[11px] font-bold mt-1 text-[#0F172A]">Selesai</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-xs p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <div>
              <p className="text-[#64748B] font-bold uppercase">Gudang Tujuan</p>
              <p className="font-extrabold text-[#0F172A]">{selectedTx?.destinationWarehouse?.name}</p>
            </div>
            <div>
              <p className="text-[#64748B] font-bold uppercase">Tanggal</p>
              <p className="font-bold text-[#0F172A]">{selectedTx && new Date(selectedTx.date).toLocaleDateString('id-ID')}</p>
            </div>
            <div>
              <p className="text-[#64748B] font-bold uppercase">Total Nominal</p>
              <p className="font-bold text-emerald-700 font-mono">{formatIDR(selectedTx?.totalAmount)}</p>
            </div>
          </div>

          <div>
            <h4 className="font-extrabold text-[#0F172A] text-xs uppercase tracking-wider mb-2">Item Barang Masuk</h4>
            <table className="w-full text-left text-xs text-[#0F172A]">
              <thead className="bg-[#F8FAFC] text-[#64748B] uppercase border-b border-[#E2E8F0]">
                <tr>
                  <th className="px-3 py-2">Barang</th>
                  <th className="px-3 py-2 text-center">Qty</th>
                  <th className="px-3 py-2 text-right">Harga Beli</th>
                  <th className="px-3 py-2 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {selectedTx?.items?.map((item) => (
                  <tr key={item.id}>
                    <td className="px-3 py-2 font-bold">{item.product?.name} ({item.product?.sku})</td>
                    <td className="px-3 py-2 text-center font-bold">{item.quantity} {item.product?.unit?.name}</td>
                    <td className="px-3 py-2 text-right font-mono">{formatIDR(item.price)}</td>
                    <td className="px-3 py-2 text-right font-mono font-bold text-emerald-700">{formatIDR(item.subtotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pt-3 border-t border-[#E2E8F0]">
            <h4 className="font-extrabold text-[#0F172A] text-xs uppercase tracking-wider mb-2">Audit Trail Log</h4>
            <div className="space-y-1 max-h-32 overflow-y-auto">
              {selectedTx?.history?.map((h) => (
                <div key={h.id} className="p-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs flex justify-between">
                  <span><strong>{h.user?.name}</strong>: {h.notes}</span>
                  <span className="font-bold text-[#1E3A8A]">{h.toStatus}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={isCancelModalOpen}
        onClose={() => setIsCancelModalOpen(false)}
        title={`Pembatalan #${selectedTx?.invoiceNumber || ''}`}
      >
        <form onSubmit={handleConfirmCancel} className="space-y-4">
          {cancelError && <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs">{cancelError}</div>}
          <div>
            <label className="block text-xs font-bold text-[#0F172A] mb-1">Alasan Pembatalan</label>
            <textarea
              rows="3"
              required
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs"
            ></textarea>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setIsCancelModalOpen(false)} className="px-4 py-2 text-xs font-bold">Batal</button>
            <button type="submit" disabled={cancelLoading} className="px-4 py-2 bg-rose-700 text-white text-xs font-bold rounded-xl shadow">Konfirmasi Batal</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default TransaksiBarangMasuk;
