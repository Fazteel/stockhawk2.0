import {
  findWarehousesRepo,
  findWarehouseByIdRepo,
  findWarehouseByCodeRepo,
  createWarehouseRepo,
  updateWarehouseRepo,
  deleteWarehouseRepo,
  getWarehouseStockAndTxCountRepo,
} from '../repository/warehouseRepository.js';

export const getWarehousesService = async ({ search, isActive }) => {
  const warehouses = await findWarehousesRepo({ search, isActive });

  return warehouses.map((w) => {
    const totalItemTypes = w.stocks.filter((s) => s.quantity > 0).length;
    const totalQuantity = w.stocks.reduce((acc, curr) => acc + curr.quantity, 0);
    const totalTransactions = w._count.sourceTx + w._count.destinationTx;
    const canDelete = totalQuantity === 0 && totalTransactions === 0;

    return {
      ...w,
      totalItemTypes,
      totalQuantity,
      totalTransactions,
      canDelete,
    };
  });
};

export const getWarehouseByIdService = async (id) => {
  const warehouse = await findWarehouseByIdRepo(id);
  if (!warehouse) {
    throw new Error('Gudang tidak ditemukan.');
  }
  return warehouse;
};

export const createWarehouseService = async ({ code, name, address, isActive }) => {
  if (!code || !name) {
    throw new Error('Kode dan Nama Gudang wajib diisi.');
  }

  const existingCode = await findWarehouseByCodeRepo(code);
  if (existingCode) {
    throw new Error(`Kode Gudang '${code}' sudah digunakan.`);
  }

  return await createWarehouseRepo({
    code,
    name,
    address: address || null,
    isActive: isActive !== undefined ? Boolean(isActive) : true,
  });
};

export const updateWarehouseService = async (id, { code, name, address, isActive }) => {
  const existing = await findWarehouseByIdRepo(id);
  if (!existing) {
    throw new Error('Gudang tidak ditemukan.');
  }

  if (code && code !== existing.code) {
    const checkCode = await findWarehouseByCodeRepo(code);
    if (checkCode) {
      throw new Error(`Kode Gudang '${code}' sudah digunakan.`);
    }
  }

  return await updateWarehouseRepo(id, {
    code: code || existing.code,
    name: name || existing.name,
    address: address !== undefined ? address : existing.address,
    isActive: isActive !== undefined ? Boolean(isActive) : existing.isActive,
  });
};

export const toggleWarehouseStatusService = async (id) => {
  const warehouse = await findWarehouseByIdRepo(id);
  if (!warehouse) {
    throw new Error('Gudang tidak ditemukan.');
  }

  return await updateWarehouseRepo(id, {
    isActive: !warehouse.isActive,
  });
};

export const deleteWarehouseService = async (id) => {
  const { totalStock, txCount } = await getWarehouseStockAndTxCountRepo(id);

  if (totalStock > 0 || txCount > 0) {
    throw new Error(
      `Gudang tidak dapat dihapus karena masih memiliki ${totalStock > 0 ? `stok barang (${totalStock} Qty)` : 'riwayat transaksi'}. Silakan gunakan tombol Aktif/Non-Aktifkan Gudang.`
    );
  }

  return await deleteWarehouseRepo(id);
};
