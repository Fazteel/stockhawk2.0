import {
  getWarehousesService,
  getWarehouseByIdService,
  createWarehouseService,
  updateWarehouseService,
  toggleWarehouseStatusService,
  deleteWarehouseService,
} from '../service/warehouseService.js';

export const getWarehouses = async (req, res) => {
  try {
    const { search, isActive } = req.query;
    const result = await getWarehousesService({ search, isActive });
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Gagal mengambil data gudang.', error: error.message });
  }
};

export const getWarehouseById = async (req, res) => {
  try {
    const { id } = req.params;
    const warehouse = await getWarehouseByIdService(id);
    res.json(warehouse);
  } catch (error) {
    res.status(404).json({ message: error.message || 'Gudang tidak ditemukan.' });
  }
};

export const createWarehouse = async (req, res) => {
  try {
    const { code, name, address, isActive } = req.body;
    const warehouse = await createWarehouseService({ code, name, address, isActive });
    res.status(201).json({ message: 'Gudang berhasil ditambahkan.', warehouse });
  } catch (error) {
    res.status(400).json({ message: error.message || 'Gagal menambahkan gudang.' });
  }
};

export const updateWarehouse = async (req, res) => {
  try {
    const { id } = req.params;
    const { code, name, address, isActive } = req.body;
    const warehouse = await updateWarehouseService(id, { code, name, address, isActive });
    res.json({ message: 'Data gudang berhasil diperbarui.', warehouse });
  } catch (error) {
    res.status(400).json({ message: error.message || 'Gagal memperbarui data gudang.' });
  }
};

export const toggleWarehouseStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await toggleWarehouseStatusService(id);
    res.json({
      message: `Status Gudang '${updated.name}' berhasil diubah menjadi ${updated.isActive ? 'Aktif' : 'Non-Aktif'}.`,
      warehouse: updated,
    });
  } catch (error) {
    res.status(400).json({ message: error.message || 'Gagal mengubah status gudang.' });
  }
};

export const deleteWarehouse = async (req, res) => {
  try {
    const { id } = req.params;
    await deleteWarehouseService(id);
    res.json({ message: 'Gudang berhasil dihapus.' });
  } catch (error) {
    res.status(400).json({ message: error.message || 'Gagal menghapus gudang.' });
  }
};
