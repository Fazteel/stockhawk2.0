import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import {
  Warehouse,
  Plus,
  Search,
  Edit2,
  Trash2,
  RefreshCw,
  MapPin,
  Power,
} from 'lucide-react';

const MasterGudang = () => {
  const { isAdmin } = useAuth();
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedWarehouse, setSelectedWarehouse] = useState(null);
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    address: '',
    isActive: true,
  });

  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  const fetchWarehouses = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/warehouses?search=${search}`);
      setWarehouses(res.data);
    } catch (err) {
      console.error('Fetch warehouses error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWarehouses();
  }, [search]);

  const handleOpenAdd = () => {
    setSelectedWarehouse(null);
    const autoCode = `GDG-00${warehouses.length + 1}`;
    setFormData({
      code: autoCode,
      name: '',
      address: '',
      isActive: true,
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (w) => {
    setSelectedWarehouse(w);
    setFormData({
      code: w.code,
      name: w.name,
      address: w.address || '',
      isActive: w.isActive,
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleToggleStatus = async (w) => {
    try {
      const res = await api.patch(`/warehouses/${w.id}/toggle-status`);
      alert(res.data.message);
      fetchWarehouses();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal mengubah status gudang.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormLoading(true);

    try {
      if (selectedWarehouse) {
        await api.put(`/warehouses/${selectedWarehouse.id}`, formData);
      } else {
        await api.post('/warehouses', formData);
      }
      setIsModalOpen(false);
      fetchWarehouses();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Gagal menyimpan data gudang.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (w) => {
    if (!window.confirm(`Apakah Anda yakin ingin menghapus permanen gudang '${w.name}'?`)) return;
    try {
      const res = await api.delete(`/warehouses/${w.id}`);
      alert(res.data.message);
      fetchWarehouses();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menghapus gudang.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#0F172A]">Master Gudang</h2>
          <p className="text-xs text-[#64748B]">Kelola data gudang yang digunakan sebagai lokasi penyimpanan dan distribusi barang</p>
        </div>

        {isAdmin && (
          <button
            onClick={handleOpenAdd}
            className="px-4 py-2.5 rounded-xl bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white text-sm font-semibold flex items-center gap-2 shadow transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Gudang Baru</span>
          </button>
        )}
      </div>

      <div className="p-4 rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] shadow-xs">
        <div className="relative max-w-sm">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kode atau nama gudang..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#0F172A] focus:border-[#1E3A8A] focus:bg-[#FFFFFF] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full py-12 text-center text-[#64748B] text-xs">
            <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-[#1E3A8A]" />
            Memuat data gudang...
          </div>
        ) : warehouses.length > 0 ? (
          warehouses.map((w) => (
            <div key={w.id} className="p-6 rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] shadow-xs space-y-4 hover:shadow-md transition-all flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#1E3A8A] border border-blue-200 flex items-center justify-center font-bold">
                      <Warehouse className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-[#0F172A] text-base">{w.name}</h3>
                      <span className="font-mono text-xs text-[#1E3A8A] font-bold">{w.code}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => isAdmin && handleToggleStatus(w)}
                    title={isAdmin ? 'Klik untuk mengubah status gudang' : ''}
                    disabled={!isAdmin}
                    className={`px-2.5 py-1 text-[10px] font-bold rounded-lg border transition-all flex items-center gap-1 ${w.isActive
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-200 hover:bg-emerald-200'
                      : 'bg-rose-100 text-rose-800 border-rose-200 hover:bg-rose-200'
                      }`}
                  >
                    <Power className="w-3 h-3" />
                    <span>{w.isActive ? 'Aktif' : 'Non-Aktif'}</span>
                  </button>
                </div>

                <div className="flex items-start gap-2 text-xs text-[#64748B]">
                  <MapPin className="w-4 h-4 text-[#64748B] shrink-0 mt-0.5" />
                  <span>{w.address || 'Alamat belum diatur'}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-[#E2E8F0] space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <p className="text-[10px] text-[#64748B] uppercase font-bold">Total Jenis Barang</p>
                    <p className="font-bold text-[#0F172A]">{w.totalItemTypes || 0} Item</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-[#64748B] uppercase font-bold">Total Stok Barang</p>
                    <p className="font-bold text-[#1E3A8A]">{w.totalQuantity || 0} Qty</p>
                  </div>
                </div>

                {isAdmin && (
                  <div className="flex items-center justify-between pt-1">
                    <button
                      onClick={() => handleToggleStatus(w)}
                      className="px-2.5 py-1.5 rounded-lg bg-[#F8FAFC] hover:bg-gray-200 text-[#0F172A] border border-[#E2E8F0] text-xs font-semibold flex items-center gap-1.5 transition-all"
                    >
                      <Power className="w-3.5 h-3.5 text-[#64748B]" />
                      <span>{w.isActive ? 'Set Non-Aktif' : 'Set Aktif Kembali'}</span>
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenEdit(w)}
                        className="p-1.5 rounded-lg bg-[#F8FAFC] hover:bg-amber-50 text-amber-700 transition-all border border-[#E2E8F0]"
                        title="Edit Gudang"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>

                      {w.canDelete ? (
                        <button
                          onClick={() => handleDelete(w)}
                          className="p-1.5 rounded-lg bg-[#F8FAFC] hover:bg-rose-50 text-rose-700 transition-all border border-[#E2E8F0]"
                          title="Hapus Gudang (Kosong & Tanpa Riwayat)"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      ) : (
                        <span
                          className="p-1.5 rounded-lg bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200"
                          title="Tidak dapat dihapus karena masih memiliki stok / riwayat transaksi"
                        >
                          <Trash2 className="w-4 h-4 opacity-40" />
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full py-12 text-center text-[#64748B] text-xs">
            Belum ada gudang terdaftar.
          </div>
        )}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedWarehouse ? 'Edit Data Gudang' : 'Tambah Gudang Baru'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              {formError}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#0F172A] mb-1">Kode Gudang</label>
            <input
              type="text"
              required
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#0F172A] focus:border-[#1E3A8A] focus:bg-[#FFFFFF] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0F172A] mb-1">Nama Gudang</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Contoh: Gudang Utama Jakarta"
              className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#0F172A] focus:border-[#1E3A8A] focus:bg-[#FFFFFF] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0F172A] mb-1">Alamat Gudang</label>
            <textarea
              rows="3"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="Alamat lengkap lokasi gudang..."
              className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#0F172A] focus:border-[#1E3A8A] focus:bg-[#FFFFFF] focus:outline-none"
            ></textarea>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <input
              type="checkbox"
              id="isWarehouseActive"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className="rounded border-[#E2E8F0] text-[#1E3A8A]"
            />
            <label htmlFor="isWarehouseActive" className="text-xs text-[#0F172A] font-bold">Gudang Status Aktif</label>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-[#F8FAFC] hover:bg-gray-200 text-xs font-bold text-[#0F172A]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={formLoading}
              className="px-4 py-2 rounded-xl bg-[#1E3A8A] hover:bg-[#1D4ED8] text-xs font-bold text-white shadow"
            >
              {formLoading ? 'Menyimpan...' : 'Simpan Gudang'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default MasterGudang;
